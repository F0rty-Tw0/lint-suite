import { realpathSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';

import { workspaceBuild } from '@lint-suite/rule-internals/build-styles/build-styles.ts';
import type { BuildSettings } from '@lint-suite/rule-internals/common/build-styles.type.ts';
import { createFileCache, readCached } from '@lint-suite/rule-internals/file-cache.ts';
import { resolveStylesheetImport, stylesheetImports } from '@lint-suite/rule-internals/stylesheet-imports.ts';
import { parse } from 'postcss-scss';

const STYLESHEET = /\.s?css$/u;

// Not `stylesheets`: no-unstyled-classes keeps other values under that name, and from source all rules share one cache identity.
const importsByFile = createFileCache<string[]>('global-stylesheet-imports');

/** `buildProjects` returns the same array until it reads the workspace again, so the paths live exactly as long. */
const pathsByProjects = new WeakMap<BuildSettings[], Set<string>>();

const realPath = (path: string): string => {
  try {
    return realpathSync(path);
  } catch {
    return path;
  }
};

const parseImports = (text: string, path: string): string[] => {
  try {
    return stylesheetImports(parse(text, { from: path }));
  } catch {
    return [];
  }
};

const importedFiles = (path: string, includePaths: string[]): string[] => {
  const specifiers = readCached(importsByFile, path, parseImports) ?? [];
  const directory = dirname(path);

  return specifiers.flatMap((specifier) => resolveStylesheetImport(specifier, directory, includePaths) ?? []);
};

const loadedStylesheets = ({ styles, includePaths }: BuildSettings): Set<string> => {
  const loaded = new Set(styles.filter((style) => STYLESHEET.test(style)));
  const followed = new Set<string>();

  // A loop over a set also visits what is added to it on the way, each path once. Links can give one folder endless paths, so
  // each file is followed once per real folder. An import of `../b` from a second link to the folder is missed.
  for (const path of loaded) {
    const real = join(realPath(dirname(path)), basename(path));
    const isFollowed = followed.has(real);

    if (isFollowed) continue;

    followed.add(real);

    for (const imported of importedFiles(path, includePaths)) loaded.add(imported);
  }

  return loaded;
};

/** By their real path: a build can reach a library through a link in `node_modules`, and the linter names the file itself. */
const globalStylesheets = (projects: BuildSettings[]): Set<string> => {
  const known = pathsByProjects.get(projects);

  if (known !== undefined) return known;

  const loaded = new Set<string>();

  for (const project of projects) {
    for (const path of loadedStylesheets(project)) loaded.add(path);
  }

  const paths = new Set(Array.from(loaded, realPath));

  pathsByProjects.set(projects, paths);

  return paths;
};

/**
 * The folder of the workspace in which the build of a project names `file`, or a stylesheet named there loads it. `undefined`
 * when `file` is not global.
 */
export const globalWorkspace = (file: string): string | undefined => {
  const build = workspaceBuild(file);

  if (build === undefined) return undefined;

  const isGlobal = globalStylesheets(build.projects).has(realPath(file));

  return isGlobal ? build.root : undefined;
};
