import type { GlobMatcher } from '@lint-suite/rule-internals/common/glob-matcher.type.ts';
import { compileGlobs } from '@lint-suite/rule-internals/utils/glob-matcher.util.ts';
import type { CompilerOptions } from 'typescript';

import { isPackageEntryPoint } from './package-entry-points.ts';
import { aliasBarrels } from './utils/alias-barrels.util.ts';

type AliasPaths = NonNullable<CompilerOptions['paths']>;

const FILE_MATCHERS = new WeakMap<string[], GlobMatcher>();

/** Keyed by the matcher above, then by `paths`: the index of public exports is cached per matcher, so its identity has to last. */
const ALIAS_MATCHERS = new WeakMap<GlobMatcher, WeakMap<AliasPaths, GlobMatcher>>();

/** Matches the files that `entryPoints` or the nearest package.json makes public. */
export const entryPointMatcher = (entryPoints: string[]): GlobMatcher => {
  const cached = FILE_MATCHERS.get(entryPoints);

  if (cached) return cached;

  const isConfigured = compileGlobs(entryPoints);
  const matcher: GlobMatcher = (file) => isConfigured(file) || isPackageEntryPoint(file);

  FILE_MATCHERS.set(entryPoints, matcher);

  return matcher;
};

/** `isEntry`, plus the barrels that a tsconfig `paths` alias in `options` names. */
export const withAliasBarrels = (isEntry: GlobMatcher, options: CompilerOptions): GlobMatcher => {
  const { paths } = options;

  if (paths === undefined) return isEntry;

  const byPaths = ALIAS_MATCHERS.get(isEntry) ?? new WeakMap<AliasPaths, GlobMatcher>();
  const cached = byPaths.get(paths);

  if (cached) return cached;

  const barrels = aliasBarrels(options);
  const matcher: GlobMatcher = (file) => isEntry(file) || barrels.has(file.replaceAll('\\', '/'));

  byPaths.set(paths, matcher);
  ALIAS_MATCHERS.set(isEntry, byPaths);

  return matcher;
};
