import type { Dirent } from 'node:fs';
import { join, parse } from 'node:path';

import { timedCache } from '@lint-suite/rule-internals/timed-cache.ts';
import { readableEntries } from '@lint-suite/rule-internals/workspace-files.ts';

import { LAYER_FOLDERS, SHARED_FOLDERS } from './common/no-cross-slice-import.const.ts';
import type { FolderTarget, SliceFolders } from './common/no-cross-slice-import.type.ts';

const isLayerFolder = (entry: Dirent): boolean => {
  return entry.isDirectory() && LAYER_FOLDERS.includes(entry.name);
};

const isSlice = (container: string, entry: Dirent): boolean => {
  const isFolder = entry.isDirectory();
  const isShared = SHARED_FOLDERS.includes(entry.name);

  if (!isFolder || isShared) return false;

  return readableEntries(join(container, entry.name)).some(isLayerFolder);
};

const moduleNameOf = (entry: Dirent): string => {
  const { name } = parse(entry.name);

  return name;
};

const readFolders = (container: string): SliceFolders => {
  const entries = readableEntries(container);
  const sliceEntries = entries.filter((entry) => isSlice(container, entry));
  const fileEntries = entries.filter((entry) => entry.isFile());
  const slices = new Set(sliceEntries.map(({ name }) => name));
  const modules = new Set(fileEntries.map(moduleNameOf));
  const folders: SliceFolders = { slices, modules };

  return folders;
};

/** Reads the disk at most once per folder in `STALE_AFTER_MS`. */
export const sliceFoldersIn = timedCache(readFolders);

/** Whether an import such as `../books` means the file `books.ts` that stands beside the folder `books/`. */
export const isFileTarget = (container: string, { name, isFolderItself }: FolderTarget): boolean => {
  if (!isFolderItself) return false;

  const { modules } = sliceFoldersIn(container);

  return modules.has(name);
};
