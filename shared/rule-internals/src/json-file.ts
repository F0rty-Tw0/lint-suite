import { readText } from './text-file.ts';

const LEADING_BOM = /^\uFEFF/u;
// Both match a string first, so what looks like a comment or a comma inside one stays.
const STRING_OR_COMMENT = /("(?:\\.|[^"\\])*")|\/\/[^\n\r]*|\/\*[\s\S]*?\*\//gu;
const STRING_OR_TRAILING_COMMA = /("(?:\\.|[^"\\])*")|,(?=\s*[\]}])/gu;

/** `JSON.parse` for the text of a file, which may start with a byte order mark. */
export const parseJson = (text: string): unknown => {
  const json = text.replace(LEADING_BOM, '');

  return JSON.parse(json);
};

/** `parseJson` that also takes comments and trailing commas, as Angular and Nx do in their own files. */
export const parseJsonc = (text: string): unknown => {
  const json = text.replace(STRING_OR_COMMENT, '$1').replace(STRING_OR_TRAILING_COMMA, '$1');

  return parseJson(json);
};

const readParsed = (path: string, parse: (text: string) => unknown): unknown => {
  const text = readText(path);

  if (text === undefined) return undefined;

  try {
    return parse(text);
  } catch {
    return undefined;
  }
};

/** The content of a JSON file. `undefined` when it is missing, cannot be read or is not valid JSON. */
export const readJson = (path: string): unknown => readParsed(path, parseJson);

/** `readJson` for a file that may hold comments and trailing commas. */
export const readJsonc = (path: string): unknown => readParsed(path, parseJsonc);
