import { dirname, join, sep } from 'node:path';

import { projectRoot } from '@lint-suite/rule-internals/file-path.ts';
import { workspaceRoot } from '@lint-suite/rule-internals/workspace-root.ts';

import type { AngularWorkspace, BuildSettings, BuildStyles } from '../common/no-unstyled-classes.type.ts';
import { mergedStyles } from '../utils/declared-styles.util.ts';
import { angularWorkspace } from './angular-workspace.ts';
import { buildProjects } from './build-projects.ts';
import { buildSettings } from './build-settings.ts';
import { readJson } from './json-file.ts';

const NO_STYLES: BuildStyles = { styles: [], includePaths: [] };

const nearestOf = (folders: Set<string>, directory: string): string | undefined => {
  const isNearest = folders.has(directory);

  if (isNearest) return directory;

  const parent = dirname(directory);

  if (parent === directory) return undefined;

  return nearestOf(folders, parent);
};

const projectFolder = (directory: string, angular?: AngularWorkspace): string | undefined => {
  const folders = new Set(angular?.projects.map(({ root }) => root));
  const manifestFolder = projectRoot(directory);

  if (manifestFolder !== undefined) folders.add(manifestFolder);

  return nearestOf(folders, directory);
};

/** `workspaceRoot` does not know `angular.json`, so it can stop at a project inside an Angular CLI workspace. */
const workspaceOf = (project: string, angular?: AngularWorkspace): string => {
  const root = workspaceRoot(project);

  if (angular === undefined) return root;

  const isInside = root.startsWith(`${angular.root}${sep}`);

  return isInside ? angular.root : root;
};

const hasStyles = ({ styles }: BuildSettings): boolean => styles.length > 0;

/**
 * The styles that the build adds to the page of a template. An app has its own. A library is shown inside apps, so it has those of
 * every project, and so has a project that names no existing file.
 */
export const buildStyles = (templateFilename: string): BuildStyles => {
  const directory = dirname(templateFilename);
  const angular = angularWorkspace(directory);
  const project = projectFolder(directory, angular);

  if (project === undefined) return NO_STYLES;

  const workspace = workspaceOf(project, angular);
  const nxJson = readJson(join(workspace, 'nx.json'));
  const own = buildSettings(project, workspace, nxJson, angular);
  const isStyled = hasStyles(own);
  const isStyledApp = isStyled && !own.isLibrary;

  if (isStyledApp) return own;

  const projects = buildProjects(workspace, angular);

  return mergedStyles(projects.filter(hasStyles));
};
