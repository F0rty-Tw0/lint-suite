import type { GlobMatcher } from '@lint-suite/rule-internals/common/glob-matcher.type.ts';
import { compileGlobs } from '@lint-suite/rule-internals/utils/glob-matcher.util.ts';

const RELATIVE_PREFIX = './';

const matchesNothing: GlobMatcher = () => false;

/**
 * Every file a package.json `exports` value points to, without its leading
 * `./`, whatever the subpath, condition or fallback array it sits in.
 */
export const exportTargets = (value: unknown): string[] => {
  if (typeof value === 'string') {
    const isRelative = value.startsWith(RELATIVE_PREFIX);

    if (!isRelative) return [];

    return [value.slice(RELATIVE_PREFIX.length)];
  }

  if (typeof value !== 'object' || value === null) return [];

  const nested: unknown[] = Object.values(value);

  return nested.flatMap((item) => exportTargets(item));
};

/** Matches package-relative paths against `targets`; `*` in a target matches any run of characters, `/` included. */
export const targetMatcher = (targets: string[]): GlobMatcher => {
  if (targets.length === 0) return matchesNothing;

  const globs = targets.map((target) => target.replaceAll('*', '**'));

  return compileGlobs(globs);
};
