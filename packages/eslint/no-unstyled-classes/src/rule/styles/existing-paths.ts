import { statSync } from 'node:fs';
import type { Stats } from 'node:fs';
import { join, relative, resolve } from 'node:path';

import type { BuildStyles } from '../common/no-unstyled-classes.type.ts';

const PLACEHOLDER = /\{(?:projectRoot|workspaceRoot)\}/gu;

const statsOf = (path: string): Stats | undefined => {
  try {
    return statSync(path);
  } catch {
    return undefined;
  }
};

const isFile = (path: string): boolean => statsOf(path)?.isFile() ?? false;

const isFolder = (path: string): boolean => statsOf(path)?.isDirectory() ?? false;

/** Nx reads a placeholder as a path below the workspace root, so only one at the start names a whole folder. */
const withoutPlaceholders = (path: string, workspace: string, project: string): string => {
  const folderOf = (placeholder: string, position: number): string => {
    const folder = placeholder === '{projectRoot}' ? project : workspace;
    const isStart = position === 0;

    if (isStart) return folder;

    return relative(workspace, folder);
  };

  return path.replaceAll(PLACEHOLDER, folderOf);
};

/** Every existing path that `declared` names below the workspace root, the project folder and the `node_modules` of both. */
export const existingPaths = (declared: BuildStyles, workspace: string, project: string): BuildStyles => {
  const folders = [workspace, project, join(workspace, 'node_modules'), join(project, 'node_modules')];
  const candidatesOf = (path: string): string[] => {
    const located = withoutPlaceholders(path, workspace, project);

    return folders.map((folder) => resolve(folder, located));
  };
  const styles = declared.styles.flatMap(candidatesOf).filter(isFile);
  const includePaths = declared.includePaths.flatMap(candidatesOf).filter(isFolder);
  const existing: BuildStyles = { styles, includePaths };

  return existing;
};
