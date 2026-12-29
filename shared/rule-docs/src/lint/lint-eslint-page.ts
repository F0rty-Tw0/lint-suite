import { join, relative } from 'node:path';

import { ESLint } from 'eslint';
import type { Linter } from 'eslint';
import { parser } from 'typescript-eslint';

import type { LintMessage, LintedFile, PageId } from '../common/rule-docs.type.ts';

const parserOptions = { projectService: true };

const languageOptions = { parser, parserOptions };

/** Comes before the preset: presets such as `rxjs` need type information but bring no parser. */
const typedConfigOf = (folder: string): Linter.Config => {
  // Without a project, the import resolver keeps the tsconfig.json of the first folder for the whole process.
  const typescript = { project: join(folder, 'tsconfig.json') };
  const resolver = { typescript };
  const settings = { 'import/resolver': resolver };
  const config: Linter.Config = {
    files: ['**/*.ts', '**/*.js'],
    languageOptions,
    settings
  };

  return config;
};

const messageOf = (message: Linter.LintMessage): LintMessage => {
  const { ruleId, message: text, fatal = false } = message;
  const lintMessage: LintMessage = { rule: ruleId, text, isParseError: fatal };

  return lintMessage;
};

/** Rejects when the preset sets a rule that does not exist or gives it wrong options, as ESLint itself does. */
export const lintEslintPage = async (folder: string, id: PageId, preset: Linter.Config[]): Promise<LintedFile[]> => {
  const eslint = new ESLint({
    cwd: folder,
    overrideConfigFile: true,
    overrideConfig: [typedConfigOf(folder), ...preset]
  });
  const results = await eslint.lintFiles([`${id}/**/*`]);
  const toLintedFile = ({ filePath, messages }: ESLint.LintResult): LintedFile => {
    const path = relative(folder, filePath);
    const file: LintedFile = { path, messages: messages.map(messageOf) };

    return file;
  };

  return results.map(toLintedFile);
};
