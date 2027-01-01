import { existsSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

import { workspaceRoot } from './workspace-root.ts';

/** The files that make their folder a project. */
export const PROJECT_FILES = ['project.json', 'package.json'];

const SOURCE_FOLDER = /^(.*\/)?src\//;

/** The nearest folder at or above `directory` with a `project.json` or `package.json`. */
export const projectRoot = (directory: string): string | undefined => {
  const hasProjectFile = PROJECT_FILES.some((name) => existsSync(join(directory, name)));

  if (hasProjectFile) return directory;

  const parent = dirname(directory);

  if (parent === directory) return undefined;

  return projectRoot(parent);
};

const pathBelow = (root: string, file: string): string => {
  const path = relative(root, file);

  return path.replaceAll('\\', '/');
};

/** The folders that a path in a rule option may start from: the project of `filename`, its workspace, `cwd`. */
export const optionFolders = (filename: string, cwd: string): string[] => {
  const file = resolve(cwd, filename);
  const project = projectRoot(dirname(file));

  if (project === undefined) return [cwd];

  return [project, workspaceRoot(project), cwd];
};

/** The path of `filename` below the workspace that holds it, so that the working directory changes nothing. */
export const workspacePath = (filename: string, cwd: string): string => {
  const file = resolve(cwd, filename);
  const project = projectRoot(dirname(file));

  if (project === undefined) return pathBelow(cwd, file);

  const root = workspaceRoot(project);

  return pathBelow(root, file);
};

/**
 * The path of `filename` below the `src` folder of its project, so a project folder named `utils` or `common` is no layer.
 * Without a `src` folder, the path below the nearest `project.json` or `package.json`, else below `cwd`.
 */
export const sourcePath = (filename: string, cwd: string): string => {
  const file = resolve(cwd, filename);
  const root = projectRoot(dirname(file)) ?? cwd;
  const path = pathBelow(root, file);

  return path.replace(SOURCE_FOLDER, '');
};
