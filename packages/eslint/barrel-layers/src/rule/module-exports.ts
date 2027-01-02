import { createFileCache, readCached } from '@lint-suite/rule-internals/file-cache.ts';

import { DEFAULT_EXPORT } from './common/barrel-layers.const.ts';
import type { ExportOrigin, ExportTable, ExportedName } from './common/barrel-layers.type.ts';
import { workspaceFile } from './module-resolver.ts';
import { exportTableOf } from './utils/export-table.util.ts';

/** A name to look for in a file. `null` stands for the whole module. */
type Hop = {
  readonly file: string;
  readonly name: string | null;
};

const exportTables = createFileCache<ExportTable>('barrel-export-tables');

const EMPTY_TABLE: ExportTable = { names: [], stars: [] };

const tableOf = (file: string): ExportTable => readCached(exportTables, file, exportTableOf) ?? EMPTY_TABLE;

const starFiles = (file: string): string[] => {
  const { stars } = tableOf(file);

  return stars.flatMap((source) => workspaceFile(source, file) ?? []);
};

const hopTo = (file: string, name: string | null): Hop => {
  const hop: Hop = { file, name };

  return hop;
};

/** Where to look on when `file` does not declare `name` itself. */
const nextHops = (file: string, name: string, exported: ExportedName | undefined): Hop[] => {
  const from = exported?.from;

  if (from) {
    const target = workspaceFile(from.source, file);

    if (target === undefined) return [];

    return [hopTo(target, from.name)];
  }

  // `export *` leaves out the default export.
  if (name === DEFAULT_EXPORT) return [];

  return starFiles(file).map((starFile) => hopTo(starFile, name));
};

/** `undefined` when no file of the workspace declares the name. */
const findOrigin = (start: Hop): Hop | undefined => {
  const open: Hop[] = [start];
  // Barrels can import each other, so each name is looked for once in a file.
  const visited = new Set<string>();

  for (let hop = open.pop(); hop; hop = open.pop()) {
    const { file, name } = hop;

    if (name === null) return hop;

    const key = JSON.stringify([file, name]);
    const isVisited = visited.has(key);

    if (isVisited) continue;

    visited.add(key);

    const { names } = tableOf(file);
    const exported = names.find((entry) => entry.name === name);

    if (exported?.from === null) return hop;

    // The last hop is looked at first, so the first `export *` wins.
    const next = nextHops(file, name, exported).toReversed();

    open.push(...next);
  }

  return undefined;
};

/**
 * The file that declares the name that `path` starts with, as `file` exports it. An exported namespace is followed with the next
 * name of the path. `undefined` when no file of the workspace declares it.
 */
export const exportOrigin = (file: string, path: string[], parents: string[] = []): ExportOrigin | undefined => {
  const [name, ...members] = path;

  if (name === undefined) return undefined;

  const declaration = findOrigin({ file, name });

  if (!declaration) return undefined;

  const names = [...parents, name];
  const isNamespace = declaration.name === null;

  if (isNamespace && members.length > 0) return exportOrigin(declaration.file, members, names);

  const origin: ExportOrigin = { name: names.join('.'), file: declaration.file, isNamespace };

  return origin;
};

const collectNames = (file: string, visited: Set<string>): string[] => {
  const isVisited = visited.has(file);

  if (isVisited) return [];

  visited.add(file);

  const { names } = tableOf(file);
  const ownNames = names.map(({ name }) => name);
  const starNames = starFiles(file).flatMap((starFile) => collectNames(starFile, visited));
  const passedOn = starNames.filter((name) => name !== DEFAULT_EXPORT);

  return [...ownNames, ...passedOn];
};

/** Every name that the file exports, also through `export *`. */
export const exportedNames = (file: string): string[] => {
  const names = new Set(collectNames(file, new Set()));

  return [...names];
};
