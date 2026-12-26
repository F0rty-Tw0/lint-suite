import { readdirSync } from 'node:fs';
import type { Dirent } from 'node:fs';
import { join, parse } from 'node:path';

import { LAYER_FOLDERS, SHARED_FOLDERS, STALE_AFTER_MS } from './common/no-cross-slice-import.const.ts';
import type { SliceFolders } from './common/no-cross-slice-import.type.ts';

type CachedFolders = {
  readonly folders: SliceFolders;
  readonly readAt: number;
};

const cache = new Map<string, CachedFolders>();

const entriesOf = (folder: string): Dirent[] => {
  try {
    return readdirSync(folder, { withFileTypes: true });
  } catch {
    return [];
  }
};

const isLayerFolder = (entry: Dirent): boolean => {
  return entry.isDirectory() && LAYER_FOLDERS.includes(entry.name);
};

const isSlice = (container: string, entry: Dirent): boolean => {
  const isFolder = entry.isDirectory();
  const isShared = SHARED_FOLDERS.includes(entry.name);

  if (!isFolder || isShared) return false;

  return entriesOf(join(container, entry.name)).some(isLayerFolder);
};

const readFolders = (container: string): SliceFolders => {
  const entries = entriesOf(container);
  const sliceEntries = entries.filter((entry) => isSlice(container, entry));
  const fileEntries = entries.filter((entry) => entry.isFile());
  const slices = new Set(sliceEntries.map(({ name }) => name));
  const modules = new Set(fileEntries.map(({ name }) => parse(name).name));
  const folders: SliceFolders = { slices, modules };

  return folders;
};

/** Reads the disk at most once per folder in `STALE_AFTER_MS`. */
export const sliceFoldersIn = (container: string): SliceFolders => {
  const now = Date.now();
  const cached = cache.get(container);
  const isFresh = cached !== undefined && now - cached.readAt <= STALE_AFTER_MS;

  if (isFresh) return cached.folders;

  const folders = readFolders(container);

  cache.set(container, { folders, readAt: now });

  return folders;
};
