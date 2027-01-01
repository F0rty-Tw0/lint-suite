import { resolve } from 'node:path';

import type { GlobMatcher } from '@lint-suite/rule-internals/common/glob-matcher.type.ts';
import type { CompilerOptions } from 'typescript';

const BARREL = /(^|\/)index(\.ts)?$/;

const SOURCE_EXTENSION = '.ts';

const WILDCARD = '*';

/** TypeScript finds `index.ts` too for a target that ends in `index`. */
const withExtension = (barrel: string): string => {
  const isComplete = barrel.endsWith(SOURCE_EXTENSION);

  if (isComplete) return barrel;

  return `${barrel}${SOURCE_EXTENSION}`;
};

/** The folder that `paths` is relative to: `baseUrl`, else the folder of the tsconfig that sets `paths`. */
const pathsDirectory = (options: CompilerOptions): string | undefined => {
  const settings: Record<string, unknown> = options;
  const { baseUrl, pathsBasePath } = settings;

  if (typeof baseUrl === 'string') return baseUrl;

  if (typeof pathsBasePath === 'string') return pathsBasePath;

  return undefined;
};

/** In `paths`, one `*` stands for any text, slashes included. */
const targetMatcher = (target: string): GlobMatcher => {
  const [start = '', end] = target.split(WILDCARD);

  if (end === undefined) return (file) => file === target;

  return (file) => file.length > start.length + end.length && file.startsWith(start) && file.endsWith(end);
};

/** Matches the `index.ts` files that a tsconfig `paths` alias names; other projects import them by that alias. */
export const aliasBarrelMatcher = (options: CompilerOptions): GlobMatcher => {
  const directory = pathsDirectory(options);

  if (directory === undefined || options.paths === undefined) return () => false;

  const targets = Object.values(options.paths).flat();
  const barrels = targets.filter((target) => BARREL.test(target)).map(withExtension);
  const files = barrels.map((barrel) => resolve(directory, barrel).replaceAll('\\', '/'));
  const matchers = files.map(targetMatcher);

  return (file) => {
    const path = file.replaceAll('\\', '/');

    return matchers.some((matches) => matches(path));
  };
};
