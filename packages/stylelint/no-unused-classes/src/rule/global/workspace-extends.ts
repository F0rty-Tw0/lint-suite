import { join } from 'node:path';

import { createFileCache, readCached } from '@lint-suite/rule-internals/file-cache.ts';
import { timedCache } from '@lint-suite/rule-internals/timed-cache.ts';
import { workspaceFiles } from '@lint-suite/rule-internals/workspace-files.ts';
import { parse } from 'postcss-scss';

import { extendedClasses } from '../utils/extended-classes.util.ts';

const STYLESHEET = /\.s?css$/u;

// Not `stylesheets`: no-unstyled-classes keeps other values under that name, and from source all rules share one cache identity.
const extendsByFile = createFileCache<string[]>('stylesheet-extends');

const parseExtends = (text: string, path: string): string[] => {
  const hasExtend = text.includes('@extend');

  if (!hasExtend) return [];

  try {
    const names = extendedClasses(parse(text, { from: path }));

    return [...names];
  } catch {
    return [];
  }
};

const readExtends = (root: string): Set<string> => {
  const files = workspaceFiles(root).filter((file) => STYLESHEET.test(file));
  const names = files.flatMap((file) => readCached(extendsByFile, join(root, file), parseExtends) ?? []);

  return new Set(names);
};

/** The classes that an `@extend` in any stylesheet of the workspace reaches. */
export const workspaceExtends = timedCache(readExtends);
