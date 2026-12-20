import { relative } from 'node:path';

import type { UsedPackages } from '../common/dependency-checks.type.ts';
import type { Project, WorkspaceModel } from '../common/modular-boundaries.type.ts';
import { isDevOnlyFile } from './dependency-filters.util.ts';
import { toPosixPath } from './posix-path.util.ts';

const PRIVATE_TAG = 'npm:private';

const isPrivate = (project: Project): boolean => project.tags.includes(PRIVATE_TAG);

/** Packages `project` imports from at least one file that is not a test or tool config file. */
const shippedPackages = (project: Project, usedByProject: UsedPackages): string[] => {
  const isShippedFile = (file: string): boolean => {
    const projectPath = toPosixPath(relative(project.root, file));

    return !isDevOnlyFile(projectPath);
  };
  const used = usedByProject.get(project) ?? new Map<string, string[]>();
  const pairs = [...used];
  const shipped = pairs.filter(([, files]) => files.some(isShippedFile));

  return shipped.map(([name]) => name);
};

/**
 * Packages a published `project` uses through the private workspace packages
 * it imports, directly or through other private ones. A published package
 * cannot depend on a private one at run time, so that code is bundled into it
 * and its imports become imports of `project`. Empty for a private `project`.
 */
export const bundledPackages = (model: WorkspaceModel, project: Project, usedByProject: UsedPackages): Set<string> => {
  const bundled = new Set<string>();
  const isPrivateProject = isPrivate(project);

  if (isPrivateProject) return bundled;

  const visited = new Set<Project>([project]);

  // A Set also iterates over entries added during the loop.
  for (const current of visited) {
    const names = shippedPackages(current, usedByProject);

    for (const name of names) {
      const imported = model.projectByPackageName.get(name);

      if (current !== project) bundled.add(name);

      if (imported === undefined) continue;

      const isPrivateImport = isPrivate(imported);

      if (isPrivateImport) visited.add(imported);
    }
  }

  return bundled;
};
