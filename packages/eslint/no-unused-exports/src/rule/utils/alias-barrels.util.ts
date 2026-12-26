import { resolve } from 'node:path';

import type { CompilerOptions } from 'typescript';

const BARREL = /(^|\/)index\.ts$/;

/** The folder that `paths` is relative to: `baseUrl`, else the folder of the tsconfig that sets `paths`. */
const pathsDirectory = (options: CompilerOptions): string | undefined => {
  const settings: Record<string, unknown> = options;
  const { baseUrl, pathsBasePath } = settings;

  if (typeof baseUrl === 'string') return baseUrl;

  if (typeof pathsBasePath === 'string') return pathsBasePath;

  return undefined;
};

/** The `index.ts` files that a tsconfig `paths` alias without `*` names; other projects import them by that alias. */
export const aliasBarrels = (options: CompilerOptions): Set<string> => {
  const directory = pathsDirectory(options);

  if (directory === undefined || options.paths === undefined) return new Set();

  const targets = Object.values(options.paths).flat();
  const barrels = targets.filter((target) => BARREL.test(target) && !target.includes('*'));
  const files = barrels.map((barrel) => resolve(directory, barrel).replaceAll('\\', '/'));

  return new Set(files);
};
