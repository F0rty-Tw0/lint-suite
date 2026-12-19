import { existsSync } from 'node:fs';
import { basename, dirname, join, parse, relative, resolve } from 'node:path';

import { compileGlobs } from '@lint-suite/rule-internals/utils/glob-matcher.util.ts';

const COMPONENT_STYLESHEET = /\.component\.(?:scss|css)$/u;
const ENTRY_NAME = /^(?:main|index)$/u;
const PARTIAL_MARKER = /^_/u;
const CURRENT_DIRECTORY = /^(?:\.\/)+/u;
const SIBLING_EXTENSIONS = ['.ts', '.html'];

const matchesGlobs = (file: string, globs: string[]): boolean => {
  if (globs.length === 0) return false;

  const path = relative(process.cwd(), file);
  const patterns = globs.map((glob) => glob.replace(CURRENT_DIRECTORY, ''));
  const isMatch = compileGlobs(patterns);

  return isMatch(path);
};

const hasSibling = (file: string, name: string): boolean => {
  const directory = dirname(file);
  const exists = (extension: string): boolean => {
    return existsSync(join(directory, `${name}${extension}`));
  };

  return SIBLING_EXTENSIONS.some(exists);
};

export const isCheckedFile = (
  file: string,
  include: string[],
  exclude: string[]
): boolean => {
  const isExcluded = matchesGlobs(file, exclude);

  if (isExcluded) return false;

  const isIncluded = matchesGlobs(file, include);
  const isComponent = COMPONENT_STYLESHEET.test(file);

  if (isIncluded || isComponent) return true;

  const { name: stem, ext } = parse(file);
  const name = stem.replace(PARTIAL_MARKER, '');
  const isEntry = ENTRY_NAME.test(name);

  if (isEntry) return false;

  return ext === '.ts' || hasSibling(file, name);
};

export const blockName = (file: string): string => {
  const path = resolve(file);
  const [stem = ''] = basename(path).split('.');
  const name = stem.replace(PARTIAL_MARKER, '');

  if (name !== 'index') return name;

  return basename(dirname(path));
};
