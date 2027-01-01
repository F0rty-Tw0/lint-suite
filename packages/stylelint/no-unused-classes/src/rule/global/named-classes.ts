import { readFileSync } from 'node:fs';
import { basename, join } from 'node:path';

import type { ClassMatcher } from '@lint-suite/rule-internals/common/class-usage.type.ts';
import { timedCache } from '@lint-suite/rule-internals/timed-cache.ts';
import { workspaceFiles } from '@lint-suite/rule-internals/workspace-files.ts';

import { mentionedClasses } from './utils/class-mentions.util.ts';

const CODE_FILE = /\.(?:html|tsx?|m?js)$/u;
/** A spec does not use a class, and a lint config names classes to ignore them. */
const SKIPPED_FILE = /\.spec\.|^(?:eslint\.config\.|stylelint\.config\.|\.eslintrc|\.stylelintrc|oxlint)/u;

const isSearched = (file: string): boolean => {
  const isCode = CODE_FILE.test(file);

  if (!isCode) return false;

  return !SKIPPED_FILE.test(basename(file));
};

/** Nothing when the file cannot be read: git also lists a file that was deleted. */
const readableText = (path: string): string => {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    return '';
  }
};

const readNamedClasses = (root: string): ClassMatcher => {
  const files = workspaceFiles(root).filter(isSearched);
  const texts = files.map((file) => readableText(join(root, file)));

  return mentionedClasses(texts);
};

/** Tells whether a template or code file of the workspace names a class. */
export const namedClasses = timedCache(readNamedClasses);
