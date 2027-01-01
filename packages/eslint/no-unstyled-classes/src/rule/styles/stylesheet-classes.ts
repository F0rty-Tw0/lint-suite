import { dirname } from 'node:path';

import { createFileCache, readCached } from '@lint-suite/rule-internals/file-cache.ts';
import { classMatcher } from '@lint-suite/rule-internals/selector-classes.ts';
import { resolveStylesheetImport } from '@lint-suite/rule-internals/stylesheet-imports.ts';
import { toRegExp } from '@lint-suite/rule-internals/utils/to-regexp.util.ts';
import { parse } from 'postcss-scss';

import type { StylesheetClasses, StylesheetEntry, StylesheetSource } from '../common/no-unstyled-classes.type.ts';
import { collectStylesheet } from './stylesheet-collection.ts';

type MergedChain = {
  readonly chain: StylesheetEntry[];
  readonly classes: StylesheetClasses;
};

type ImportWalk = {
  readonly includePaths: string[];
  readonly chain: StylesheetEntry[];
  readonly visited: Set<string>;
};

const EMPTY_ENTRY: StylesheetEntry = { classes: [], patterns: [], imports: [] };

const stylesheets = createFileCache<StylesheetEntry>('stylesheets');
const inlineStylesheets = new Map<string, StylesheetEntry>();
const merged = new Map<string, MergedChain>();

const parseStylesheet = (source: string, path: string): StylesheetEntry => {
  try {
    return collectStylesheet(parse(source, { from: path }));
  } catch {
    return EMPTY_ENTRY;
  }
};

const fileEntry = (path: string): StylesheetEntry => {
  return readCached(stylesheets, path, parseStylesheet) ?? EMPTY_ENTRY;
};

const inlineEntry = (source: string, path: string): StylesheetEntry => {
  const key = `${path}\0${source}`;
  const cached = inlineStylesheets.get(key);

  if (cached !== undefined) return cached;

  const entry = parseStylesheet(source, path);

  inlineStylesheets.set(key, entry);

  return entry;
};

const collectImports = (entry: StylesheetEntry, directory: string, walk: ImportWalk): void => {
  const { includePaths, chain, visited } = walk;

  for (const specifier of entry.imports) {
    const imported = resolveStylesheetImport(specifier, directory, includePaths);

    if (imported === null) continue;

    const isVisited = visited.has(imported);

    if (isVisited) continue;

    visited.add(imported);

    const importedEntry = fileEntry(imported);

    chain.push(importedEntry);
    collectImports(importedEntry, dirname(imported), walk);
  }
};

const entryOf = (source: StylesheetSource): StylesheetEntry => {
  if (source.kind === 'file') return fileEntry(source.path);

  return inlineEntry(source.source, source.path);
};

const collectChain = (source: StylesheetSource, walk: ImportWalk): void => {
  const { chain, visited } = walk;

  if (source.kind === 'file') {
    const isVisited = visited.has(source.path);

    if (isVisited) return;

    visited.add(source.path);
  }

  const entry = entryOf(source);

  chain.push(entry);
  collectImports(entry, dirname(source.path), walk);
};

const mergeChain = (chain: StylesheetEntry[]): StylesheetClasses => {
  const exact = new Set<string>();
  const patterns: string[] = [];

  for (const entry of chain) {
    for (const name of entry.classes) exact.add(name);

    patterns.push(...entry.patterns);
  }

  const compiled = patterns.map(toRegExp);
  const has = classMatcher(exact, compiled);
  const size = exact.size + compiled.length;
  const classes: StylesheetClasses = { has, size };

  return classes;
};

const isCurrentChain = (cached: MergedChain | undefined, chain: StylesheetEntry[]): cached is MergedChain => {
  if (cached === undefined) return false;

  if (cached.chain.length !== chain.length) return false;

  return cached.chain.every((entry, position) => entry === chain[position]);
};

const sourceKey = (source: StylesheetSource): string => {
  if (source.kind === 'file') return source.path;

  return `${source.path}\0${source.source}`;
};

const keyOf = (sources: StylesheetSource[], includePaths: string[]): string => {
  const sourceKeys = sources.map(sourceKey);

  return JSON.stringify([sourceKeys, includePaths]);
};

export const stylesheetClasses = (sources: StylesheetSource[], includePaths: string[] = []): StylesheetClasses => {
  const chain: StylesheetEntry[] = [];
  const walk: ImportWalk = { includePaths, chain, visited: new Set() };

  for (const source of sources) collectChain(source, walk);

  const key = keyOf(sources, includePaths);
  const cached = merged.get(key);

  if (isCurrentChain(cached, chain)) return cached.classes;

  const classes = mergeChain(chain);
  const fresh: MergedChain = { chain, classes };

  merged.set(key, fresh);

  return classes;
};
