import { dirname, join, sep } from 'node:path';

import type { AngularWorkspace, BuildSettings, BuildStyles, WorkspaceBuild } from '../common/build-styles.type.ts';
import { projectRoot } from '../file-path.ts';
import { readJsonc } from '../json-file.ts';
import { mergedStyles } from '../utils/declared-styles.util.ts';
import { workspaceRoot } from '../workspace-root.ts';
import { angularWorkspace } from './angular-workspace.ts';
import { buildProjects } from './build-projects.ts';
import { buildSettings } from './build-settings.ts';

type ProjectLocation = {
  readonly project: string;
  readonly workspace: string;
  readonly angular: AngularWorkspace | undefined;
};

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

const projectLocation = (filename: string): ProjectLocation | undefined => {
  const directory = dirname(filename);
  const angular = angularWorkspace(directory);
  const project = projectFolder(directory, angular);

  if (project === undefined) return undefined;

  const workspace = workspaceOf(project, angular);
  const location: ProjectLocation = { project, workspace, angular };

  return location;
};

const hasStyles = ({ styles }: BuildSettings): boolean => styles.length > 0;

/**
 * The styles that the build adds to the page of a template. An app has its own. A library is shown inside apps, so it has those of
 * every project, and so has a project that names no existing file.
 */
export const buildStyles = (templateFilename: string): BuildStyles => {
  const location = projectLocation(templateFilename);

  if (location === undefined) return NO_STYLES;

  const { project, workspace, angular } = location;
  const nxJson = readJsonc(join(workspace, 'nx.json'));
  const own = buildSettings(project, workspace, nxJson, angular);
  const isStyled = hasStyles(own);
  const isStyledApp = isStyled && !own.isLibrary;

  if (isStyledApp) return own;

  const projects = buildProjects(workspace, angular);

  return mergedStyles(projects.filter(hasStyles));
};

/**
 * The workspace that holds `filename`, with every project in it. `undefined` for a file without a project folder. `projects` stays
 * the same array until `buildProjects` reads the workspace again.
 */
export const workspaceBuild = (filename: string): WorkspaceBuild | undefined => {
  const location = projectLocation(filename);

  if (location === undefined) return undefined;

  const { workspace, angular } = location;
  const build: WorkspaceBuild = { root: workspace, projects: buildProjects(workspace, angular) };

  return build;
};
