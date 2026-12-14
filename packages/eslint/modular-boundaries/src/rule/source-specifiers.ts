import {
  createFileCache,
  readCached
} from '@lint-suite/rule-internals/file-cache.ts';

import { extractSpecifiers } from './utils/specifiers.util.ts';

const specifierCache = createFileCache<string[]>(
  'modular-boundaries-specifiers'
);

/**
 * Module specifiers imported by `file`, read through the persistent cache, or
 * `null` when the file cannot be read.
 */
export const readSpecifiers = (file: string): string[] | null => {
  return readCached(specifierCache, file, (text) => extractSpecifiers(text));
};
