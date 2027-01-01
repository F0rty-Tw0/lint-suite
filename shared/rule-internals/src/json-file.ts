import { readFileSync } from 'node:fs';

const LEADING_BOM = /^\uFEFF/u;

/** `JSON.parse` for the text of a file, which may start with a byte order mark. */
export const parseJson = (text: string): unknown => {
  const json = text.replace(LEADING_BOM, '');

  return JSON.parse(json);
};

/** The content of a JSON file. `undefined` when it is missing, cannot be read or is not valid JSON. */
export const readJson = (path: string): unknown => {
  try {
    return parseJson(readFileSync(path, 'utf8'));
  } catch {
    return undefined;
  }
};
