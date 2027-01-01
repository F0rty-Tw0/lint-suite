import { dirname, isAbsolute, relative } from 'node:path';

import type { GlobMatcher } from '@lint-suite/rule-internals/common/glob-matcher.type.ts';
import { projectRoot } from '@lint-suite/rule-internals/file-path.ts';
import { isPackageEntryPoint } from '@lint-suite/rule-internals/package-entry-points.ts';
import { timedCache } from '@lint-suite/rule-internals/timed-cache.ts';
import { compileGlobs } from '@lint-suite/rule-internals/utils/glob-matcher.util.ts';
import { workspaceRoot } from '@lint-suite/rule-internals/workspace-root.ts';
import type { CompilerOptions } from 'typescript';

import { aliasBarrelMatcher } from './utils/alias-barrels.util.ts';
import { testSupportMatcher } from './utils/test-support.util.ts';

type AliasPaths = CompilerOptions['paths'];

type ProjectEntries = {
  readonly paths: AliasPaths;
  readonly matcher: GlobMatcher;
};

const ALL_FOLDERS = '**/';

const FILE_MATCHERS = new WeakMap<string[], GlobMatcher>();

/**
 * Keyed by the matcher above, then by tsconfig file: the index of public exports is cached per matcher, so its identity has
 * to last until `paths` changes.
 */
const PROJECT_MATCHERS = new WeakMap<GlobMatcher, Map<unknown, ProjectEntries>>();

const isRelativePattern = (pattern: string): boolean => {
  const isForAllFolders = pattern.startsWith(ALL_FOLDERS);

  return !isForAllFolders && !isAbsolute(pattern);
};

const readPatternFolders = (directory: string): string[] => {
  const project = projectRoot(directory);

  if (project === undefined) return [];

  return [project, workspaceRoot(project)];
};

/** The folders that a relative pattern may start from, for the files in `directory`: their project and its workspace. */
const patternFolders = timedCache(readPatternFolders);

/** Matches the files that the relative patterns name. */
const relativeMatcher = (entryPoints: string[]): GlobMatcher => {
  const patterns = entryPoints.filter(isRelativePattern);

  if (patterns.length === 0) return () => false;

  const isNamed = compileGlobs(patterns);

  return (file) => {
    const folders = patternFolders(dirname(file));

    return folders.some((folder) => isNamed(relative(folder, file)));
  };
};

/** Matches the files that `entryPoints` or the nearest package.json makes public. */
export const entryPointMatcher = (entryPoints: string[]): GlobMatcher => {
  const cached = FILE_MATCHERS.get(entryPoints);

  if (cached) return cached;

  const isConfigured = compileGlobs(entryPoints);
  const isNamedFromFolder = relativeMatcher(entryPoints);
  const matcher: GlobMatcher = (file) => isConfigured(file) || isNamedFromFolder(file) || isPackageEntryPoint(file);

  FILE_MATCHERS.set(entryPoints, matcher);

  return matcher;
};

/** `isEntry`, plus the barrels that a tsconfig `paths` alias in `options` names and the test code of the project. */
export const withProjectEntries = (isEntry: GlobMatcher, options: CompilerOptions): GlobMatcher => {
  const { configFilePath, paths } = options;
  const byConfig = PROJECT_MATCHERS.get(isEntry) ?? new Map<unknown, ProjectEntries>();
  const cached = byConfig.get(configFilePath);
  const isCurrent = cached !== undefined && cached.paths === paths;

  if (isCurrent) return cached.matcher;

  const isAliasBarrel = aliasBarrelMatcher(options);
  const isTestSupport = testSupportMatcher(options);
  const matcher: GlobMatcher = (file) => isEntry(file) || isAliasBarrel(file) || isTestSupport(file);

  byConfig.set(configFilePath, { paths, matcher });
  PROJECT_MATCHERS.set(isEntry, byConfig);

  return matcher;
};
