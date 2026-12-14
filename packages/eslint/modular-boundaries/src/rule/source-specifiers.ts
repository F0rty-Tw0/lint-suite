import {
  createFileCache,
  readCached
} from '@lint-suite/rule-internals/file-cache.ts';

import {
  extractResolvedSpecifiers,
  extractSpecifiers
} from './utils/specifiers.util.ts';

const specifierCache = createFileCache<string[]>(
  'modular-boundaries-specifiers'
);

const resolvedSpecifierCache = createFileCache<string[]>(
  'modular-boundaries-resolved-specifiers'
);

/**
 * Module specifiers imported by `file`, read through the persistent cache, or
 * `null` when the file cannot be read.
 */
export const readSpecifiers = (file: string): string[] | null => {
  return readCached(specifierCache, file, (text) => extractSpecifiers(text));
};

/**
 * Literal specifiers `file` passes to `import.meta.resolve` or
 * `require.resolve`, read through their own persistent cache, or `null` when
 * the file cannot be read. Only dependency-checks reads them; the project graph
 * does not.
 */
export const readResolvedSpecifiers = (file: string): string[] | null => {
  return readCached(resolvedSpecifierCache, file, extractResolvedSpecifiers);
};
