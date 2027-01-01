import { basename, dirname, join, relative, resolve } from 'node:path';

import type { GlobMatcher } from '@lint-suite/rule-internals/common/glob-matcher.type.ts';
import { timedCache } from '@lint-suite/rule-internals/timed-cache.ts';
import { targetMatcher } from '@lint-suite/rule-internals/utils/export-targets.util.ts';
import { isRecord } from '@lint-suite/rule-internals/utils/record.util.ts';
import { readConfigFile, sys } from 'typescript';

import { INDEX_FILE } from './common/meaningful-barrel.const.ts';

const CONFIG_FILES = ['tsconfig.base.json', 'tsconfig.json'];

const BARE_INDEX = 'index';

/** The source files that TypeScript looks for when a target has no extension. */
const RESOLVED_SUFFIX = '.{ts,tsx,js,jsx}';

const isList = (value: unknown): value is unknown[] => Array.isArray(value);

const isString = (value: unknown): value is string => typeof value === 'string';

const withForwardSlashes = (path: string): string => path.replaceAll('\\', '/');

/** A glob for the index files that one target names; none for a target that names another file or a folder. */
const indexFileGlobs = (target: string): string[] => {
  const name = basename(target);

  if (name === BARE_INDEX) return [`${target}${RESOLVED_SUFFIX}`];

  const isIndexFile = INDEX_FILE.test(name);

  if (!isIndexFile) return [];

  return [target];
};

const readText = (path: string): string | undefined => sys.readFile(path);

/**
 * The `compilerOptions` of a tsconfig that parses. `readConfigFile` fills `config` even for a file with a syntax error,
 * and it throws on such a file when the path has backslashes.
 */
const readCompilerOptions = (file: string): unknown => {
  const result = readConfigFile(withForwardSlashes(file), readText);
  const config: unknown = result.config;

  if (result.error !== undefined || !isRecord(config)) return undefined;

  return config['compilerOptions'];
};

/** The folder that `paths` is relative to. */
const pathsFolder = (folder: string, baseUrl: unknown): string => {
  if (!isString(baseUrl)) return folder;

  return resolve(folder, withForwardSlashes(baseUrl));
};

/** Globs for the index files that `paths` in one tsconfig names, relative to its folder. */
const barrelTargets = (folder: string, configFile: string): string[] => {
  const options = readCompilerOptions(join(folder, configFile));

  if (!isRecord(options)) return [];

  const { baseUrl, paths } = options;

  if (!isRecord(paths)) return [];

  const base = pathsFolder(folder, baseUrl);
  const lists = Object.values(paths).filter(isList);
  const targets = lists.flat().filter(isString);
  const barrels = targets.map(withForwardSlashes).flatMap(indexFileGlobs);
  const files = barrels.map((barrel) => resolve(base, barrel));

  return files.map((file) => withForwardSlashes(relative(folder, file)));
};

const readFolderAliases = (folder: string): GlobMatcher => {
  const targets = CONFIG_FILES.flatMap((configFile) => barrelTargets(folder, configFile));

  return targetMatcher(targets);
};

/** Matches the files, relative to `folder`, that a tsconfig in it names. */
const folderAliases = timedCache(readFolderAliases);

const isNamedFrom = (folder: string, file: string): boolean => {
  const isNamed = folderAliases(folder);
  const isNamedHere = isNamed(relative(folder, file));

  if (isNamedHere) return true;

  const parent = dirname(folder);

  if (parent === folder) return false;

  return isNamedFrom(parent, file);
};

/** Whether a `paths` alias names `file`, in a tsconfig of its folder or any folder above. `extends` is not followed. */
export const isAliasBarrel = (file: string): boolean => isNamedFrom(dirname(file), file);
