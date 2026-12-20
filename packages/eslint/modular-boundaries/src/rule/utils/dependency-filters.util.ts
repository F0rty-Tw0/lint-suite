import type { NameMatcher } from '../common/dependency-checks.type.ts';

const REGEXP_SPECIALS = /[.+?^${}()|[\]\\]/gu;

const TEST_BASENAME = /\.(?:spec|test)\./u;

const CONFIG_MARKER = '.config.';

const SOURCE_DIRECTORY = 'src';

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
 * test or tool config file: a `*.spec.*` or `*.test.*` basename, a `test` or
 * `__tests__` directory segment, or a `*.config.*` basename outside `src`.
 * A config under `src`, such as Angular's `app.config.ts`, is app code.
 */
export const isDevOnlyFile = (projectPath: string): boolean => {
  const segments = projectPath.split('/');
  const basename = segments.pop() ?? '';
  const isTestFile = TEST_BASENAME.test(basename);
  const isConfigFile = basename.includes(CONFIG_MARKER);
  const isInSource = segments.includes(SOURCE_DIRECTORY);
  const isToolConfig = isConfigFile && !isInSource;
  const isTestDirectory = (segment: string): boolean => {
    return DEV_ONLY_DIRECTORIES.includes(segment);
  };
  const isInTestDirectory = segments.some(isTestDirectory);

  return isTestFile || isToolConfig || isInTestDirectory;
};
