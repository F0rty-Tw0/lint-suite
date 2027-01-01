import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import type { Dirent } from 'node:fs';
import { join, relative } from 'node:path';

const GIT_LIST_ARGS = ['ls-files', '-z', '--cached', '--others', '--exclude-standard'];
// The 1 MiB spawnSync default overflows on large repositories.
const GIT_MAX_BUFFER = 512 * 1024 * 1024;
const SKIPPED_DIRECTORIES = new Set(['node_modules', '.git']);

/**
 * The files below `root` that git tracks or would track, relative to it. `undefined` outside git and when git lists nothing,
 * such as in a folder that git ignores.
 */
export const gitFiles = (root: string): string[] | undefined => {
  const result = spawnSync('git', GIT_LIST_ARGS, {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: GIT_MAX_BUFFER
  });
  const hasFailed = result.error !== undefined || result.status !== 0;

  if (hasFailed) return undefined;

  const paths = result.stdout.split('\0');
  const files = paths.filter((path) => path !== '');

  if (files.length === 0) return undefined;

  return files;
};

const isWalkedDirectory = (entry: Dirent): boolean => {
  return entry.isDirectory() && !SKIPPED_DIRECTORIES.has(entry.name);
};

/** What `directory` holds; nothing when it cannot be read. */
export const readableEntries = (directory: string): Dirent[] => {
  try {
    return readdirSync(directory, { withFileTypes: true });
  } catch {
    return [];
  }
};

/** Every file below `root`, relative to it, without `node_modules` and `.git`. */
export const walkFiles = (root: string, directory: string = root): string[] => {
  const entries = readableEntries(directory);
  const files: string[] = [];

  for (const entry of entries) {
    const path = join(directory, entry.name);

    const isFile = entry.isFile();

    if (isFile) files.push(relative(root, path));

    const isWalked = isWalkedDirectory(entry);

    if (!isWalked) continue;

    const nestedFiles = walkFiles(root, path);

    // A spread passes every file as an argument, which overflows the stack in a folder with very many files.
    for (const file of nestedFiles) files.push(file);
  }

  return files;
};
