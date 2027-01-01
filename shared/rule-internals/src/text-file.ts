import { readFileSync, statSync } from 'node:fs';

/** The text of the file at `path`. `undefined` when it cannot be read, or when it is a device or a pipe, which may never end. */
export const readText = (path: string): string | undefined => {
  try {
    const stats = statSync(path);
    const isFile = stats.isFile();

    if (!isFile) return undefined;

    // A file of the system, such as one in /proc, says that it is empty and can be as large as the memory.
    if (stats.size === 0) return '';

    return readFileSync(path, 'utf8');
  } catch {
    return undefined;
  }
};
