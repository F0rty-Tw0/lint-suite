import { readFileSync, statSync } from 'node:fs';

/** The text of the file at `path`. `undefined` when it cannot be read, or when it is a device or a pipe, which may never end. */
export const readText = (path: string): string | undefined => {
  try {
    const isFile = statSync(path).isFile();

    if (!isFile) return undefined;

    return readFileSync(path, 'utf8');
  } catch {
    return undefined;
  }
};
