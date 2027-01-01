import { join } from 'node:path';

import type { AngularWorkspace, BuildSettings, BuildStyles, BuildTarget } from '../common/build-styles.type.ts';
import { readJson, readJsonc } from '../json-file.ts';
import { declaredStyles, mergedStyles } from '../utils/declared-styles.util.ts';
import { projectManifest } from '../utils/project-manifest.util.ts';
import { isRecord } from '../utils/record.util.ts';
import { targetDefaults } from '../utils/target-defaults.util.ts';
import { existingPaths } from './existing-paths.ts';

const TARGET_FIELDS = ['targets'];

const packageProject = (project: string): unknown => {
  const content = readJson(join(project, 'package.json'));

  if (!isRecord(content)) return undefined;

  return content['nx'];
};

const stylesOf = (targets: BuildTarget[], workspace: string, project: string): BuildStyles[] => {
  return targets.map((target) => existingPaths(declaredStyles(target), workspace, project));
};

/**
 * The build settings of the project in the folder `project`, added together from every file that describes it. `nxJson` is the
 * content of the `nx.json` in `workspace`. The paths of an `angular.json` start at its own folder, which can lie below `workspace`.
 */
export const buildSettings = (project: string, workspace: string, nxJson: unknown, angular?: AngularWorkspace): BuildSettings => {
  const projects = [readJsonc(join(project, 'project.json')), packageProject(project)];
  const manifests = projects.map((content) => projectManifest(content, TARGET_FIELDS));
  const angularProjects = angular?.projects.filter(({ root }) => root === project) ?? [];
  const angularManifests = angularProjects.map(({ manifest }) => manifest);
  const targets = manifests.flatMap((manifest) => manifest.targets);
  const angularTargets = angularManifests.flatMap((manifest) => manifest.targets);
  const defaults = targetDefaults(nxJson, [...targets, ...angularTargets]);
  const own = stylesOf(targets, workspace, project);
  const fromAngular = stylesOf(angularTargets, angular?.root ?? workspace, project);
  const fromDefaults = stylesOf(defaults, workspace, project);
  const { styles, includePaths } = mergedStyles([...own, ...fromAngular, ...fromDefaults]);
  const everyManifest = [...manifests, ...angularManifests];
  const isLibrary = everyManifest.some((manifest) => manifest.isLibrary);
  const settings: BuildSettings = { isLibrary, styles, includePaths };

  return settings;
};
