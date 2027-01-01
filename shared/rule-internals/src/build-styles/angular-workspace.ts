import { existsSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';

import type { AngularProject, AngularWorkspace } from '../common/build-styles.type.ts';
import { createFileCache, readCached } from '../file-cache.ts';
import { parseJsonc } from '../json-file.ts';
import { projectManifest } from '../utils/project-manifest.util.ts';
import { isRecord, recordEntries } from '../utils/record.util.ts';

const ANGULAR_FILE = 'angular.json';
const TARGET_FIELDS = ['architect', 'targets'];

const angularFiles = createFileCache<AngularProject[]>('angular-projects');

const isAbove = (folder: string, root: string): boolean => {
  const [first] = relative(folder, root).split(sep);

  return first !== '' && first !== '..';
};

const contentOf = (text: string): unknown => {
  try {
    return parseJsonc(text);
  } catch {
    return undefined;
  }
};

const parseProjects = (text: string, path: string): AngularProject[] => {
  const root = dirname(path);
  const content = contentOf(text);

  if (!isRecord(content)) return [];

  const projects: AngularProject[] = [];

  for (const [, entry] of recordEntries(content['projects'])) {
    const { root: declared } = entry;

    if (typeof declared !== 'string') continue;

    // The Angular build joins the paths too, so a root of `/` is the folder of the `angular.json`, not of the disk.
    const folder = resolve(join(root, declared));
    const isTooHigh = isAbove(folder, root);

    // The search for the other projects would start there and leave the workspace.
    if (isTooHigh) continue;

    projects.push({ root: folder, manifest: projectManifest(entry, TARGET_FIELDS) });
  }

  return projects;
};

const projectsIn = (root: string): AngularProject[] => {
  return readCached(angularFiles, join(root, ANGULAR_FILE), parseProjects) ?? [];
};

/** The projects of the nearest `angular.json` at or above `directory`. */
export const angularWorkspace = (directory: string): AngularWorkspace | undefined => {
  const isRoot = existsSync(join(directory, ANGULAR_FILE));

  if (isRoot) {
    const workspace: AngularWorkspace = { root: directory, projects: projectsIn(directory) };

    return workspace;
  }

  const parent = dirname(directory);

  if (parent === directory) return undefined;

  return angularWorkspace(parent);
};
