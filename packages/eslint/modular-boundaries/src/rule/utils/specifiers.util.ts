import { preProcessFile } from 'typescript';
import type { FileReference } from 'typescript';

const RESOLVE_CALL =
  /\b(?:import\.meta|require)\.resolve\s*\(\s*(?<quote>['"`])(?<specifier>[^'"`\\$\n]+)\k<quote>/gu;

const nameOf = (reference: FileReference): string => reference.fileName;

const specifierOf = (match: RegExpExecArray): string[] => {
  const specifier = match.groups?.['specifier'];

  if (specifier === undefined) return [];

  return [specifier];
};

/**
 * Import specifiers of a source text (static, type, re-export, `require`,
 * dynamic `import`), read by the TypeScript scanner without building an AST.
 */
export const extractSpecifiers = (text: string): string[] => {
  const { importedFiles } = preProcessFile(text, true, true);

  return importedFiles.map(nameOf);
};

/**
 * String-literal first arguments of `import.meta.resolve(...)` and
 * `require.resolve(...)`, which `extractSpecifiers` does not see. A plain text
 * scan: a call written inside a comment or a string also matches, which only
 * over-counts uses. Variable and substituted template arguments are skipped.
 */
export const extractResolvedSpecifiers = (text: string): string[] => {
  const calls = text.matchAll(RESOLVE_CALL);
  const matches = [...calls];

  return matches.flatMap(specifierOf);
};
