import { readFileSync } from 'node:fs';

/** `undefined` when `text` is not valid JSON. */
export const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
};

/** The content of a JSON file. `undefined` when it is missing, cannot be read or is not valid JSON. */
export const readJson = (path: string): unknown => {
  try {
    return parseJson(readFileSync(path, 'utf8'));
  } catch {
    return undefined;
  }
};
