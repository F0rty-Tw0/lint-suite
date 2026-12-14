import type { NameMatcher } from '../common/dependency-checks.type.ts';

const REGEXP_SPECIALS = /[.+?^${}()|[\]\\]/gu;

const DEV_ONLY_BASENAME = /\.(?:spec|test|config)\./u;

const DEV_ONLY_DIRECTORIES = ['test', '__tests__'];

const NOTHING_IGNORED: NameMatcher = () => false;

const patternSource = (pattern: string): string => {
  const escaped = pattern.replaceAll(REGEXP_SPECIALS, '\\$&');

  return escaped.replaceAll('*', '.*');
};

/** Matches a dependency name against `patterns`; `*` matches any run of characters, `/` included. */
export const ignoredDependencyMatcher = (patterns: string[]): NameMatcher => {
  if (patterns.length === 0) return NOTHING_IGNORED;

  const sources = patterns.map(patternSource);
  const regex = new RegExp(`^(?:${sources.join('|')})$`, 'u');
  const matches: NameMatcher = (name) => regex.test(name);

  return matches;
};

/**
 * Whether a file at `projectPath` (POSIX, relative to its project root) is a
 * test or config file: a `*.spec.*`, `*.test.*` or `*.config.*` basename, or a
 * `test` or `__tests__` directory segment.
 */
export const isDevOnlyFile = (projectPath: string): boolean => {
  const segments = projectPath.split('/');
  const basename = segments.pop() ?? '';
  const isDevBasename = DEV_ONLY_BASENAME.test(basename);
  const isTestDirectory = (segment: string): boolean => {
    return DEV_ONLY_DIRECTORIES.includes(segment);
  };
  const isInTestDirectory = segments.some(isTestDirectory);

  return isDevBasename || isInTestDirectory;
};
