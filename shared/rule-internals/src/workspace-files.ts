import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import type { Dirent } from 'node:fs';
import { dirname, join, relative } from 'node:path';

// A linted folder can look like a git repository of its own, and its `config` could name a command for git to run.
const GIT_SAFE_ARGS = ['-c', 'core.fsmonitor=false', '-c', 'safe.bareRepository=explicit'];
// Git fetches what a partial clone misses, and the config names the command for that. Older versions know only the second one.
const GIT_OFFLINE = { GIT_NO_LAZY_FETCH: '1', GIT_ALLOW_PROTOCOL: '' };
const GIT_LIST_ARGS = ['ls-files', '-z', '--cached', '--others', '--exclude-standard'];
// Windows looks for the program in `cwd` first, so git starts in a folder that the workspace does not control.
const GIT_START_FOLDER = dirname(process.execPath);
// The 1 MiB spawnSync default overflows on large repositories.
const GIT_MAX_BUFFER = 512 * 1024 * 1024;
const SKIPPED_DIRECTORIES = new Set(['node_modules', '.git']);

/**
 * The files below `root` that git tracks or would track, relative to it. `undefined` outside git and when git lists nothing,
 * such as in a folder that git ignores.
 */
export const gitFiles = (root: string): string[] | undefined => {
  const env = { ...process.env, ...GIT_OFFLINE };
  const result = spawnSync('git', ['-C', root, ...GIT_SAFE_ARGS, ...GIT_LIST_ARGS], {
    cwd: GIT_START_FOLDER,
    encoding: 'utf8',
    env,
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

/** The files that git knows below `root`, else every file below it, relative to it. */
export const workspaceFiles = (root: string): string[] => gitFiles(root) ?? walkFiles(root);
