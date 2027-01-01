import { existsSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';

import type { AtRule, Root } from 'postcss';

const IMPORT_AT_RULES = new Set(['use', 'import', 'forward']);
const QUOTED = /'([^']*)'|"([^"]*)"/u;
const SKIPPED_PREFIXES = ['sass:', 'http', 'url('];

const specifierOf = (params: string): string | null => {
  const match = QUOTED.exec(params);

  if (!match) return null;

  return match[1] ?? match[2] ?? null;
};

const isResolvable = (specifier: string): boolean => {
  const isEmpty = specifier.length === 0;

  if (isEmpty) return false;

  const isSkipped = SKIPPED_PREFIXES.some((prefix) => specifier.startsWith(prefix));

  if (isSkipped) return false;

  return !specifier.endsWith('.css');
};

/** The specifier of a `@use`, `@import`, or `@forward` that may name a file. */
export const importSpecifier = (params: string): string | null => {
  const specifier = specifierOf(params);

  if (specifier === null) return null;

  const isCandidate = isResolvable(specifier);

  if (!isCandidate) return null;

  return specifier;
};

/** The specifiers of every `@use`, `@import` and `@forward` in `root` that may name a file, in the order of the text. */
export const stylesheetImports = (root: Root): string[] => {
  const specifiers: string[] = [];
  const onAtRule = (node: AtRule): void => {
    const isImport = IMPORT_AT_RULES.has(node.name);

    if (!isImport) return;

    const specifier = importSpecifier(node.params);

    if (specifier !== null) specifiers.push(specifier);
  };

  root.walkAtRules(onAtRule);

  return specifiers;
};

const candidatesOf = (path: string): string[] => {
  const isStylesheet = path.endsWith('.scss');

  if (isStylesheet) return [path, join(dirname(path), `_${basename(path)}`)];

  const partial = join(dirname(path), `_${basename(path)}.scss`);

  return [`${path}.scss`, partial, join(path, 'index.scss'), join(path, '_index.scss')];
};

/**
 * The file a specifier names right now. Resolved on every read, never with
 * the parse: a partial created after the `@use` was written must show up
 * without the importer changing. Looked up beside the importer first, then in each include path.
 */
export const resolveStylesheetImport = (specifier: string, directory: string, includePaths: string[] = []): string | null => {
  const folders = [directory, ...includePaths];

  // Folder by folder, because most imports are found in the first one.
  for (const folder of folders) {
    const candidates = candidatesOf(resolve(folder, specifier));
    const existing = candidates.find((candidate) => existsSync(candidate));

    if (existing !== undefined) return existing;
  }

  return null;
};
