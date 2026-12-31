import { readFileSync } from 'node:fs';

/** The content of a JSON file. `undefined` when it is missing, cannot be read or is not valid JSON. */
export const readJson = (path: string): unknown => {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return undefined;
  }
};
