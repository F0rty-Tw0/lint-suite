import { extname, relative } from 'node:path';

import stylelint from 'stylelint';
import type { Config, LintResult, Warning } from 'stylelint';

import type {
  LintMessage,
  LintedFile,
  RulePage
} from '../common/rule-docs.type.ts';

const messageOf = ({ rule, text }: Warning): LintMessage => {
  const isParseError = rule === 'CssSyntaxError';
  const lintMessage: LintMessage = { rule, text, isParseError };

  return lintMessage;
};

const selectorErrorOf = (
  error: LintResult['parseErrors'][number]
): LintMessage => {
  const { text } = error;
  const lintMessage: LintMessage = { rule: null, text, isParseError: true };

  return lintMessage;
};

const isUnknownRule = ({ rule, text }: Warning): boolean => {
  return text.startsWith(`Unknown rule ${rule}.`);
};

/** Stylelint lists a missing or misconfigured rule in its results instead of throwing. */
const assertRulesExist = (results: LintResult[]): void => {
  const warnings = results.flatMap((result) => result.warnings);
  const unknownRules = warnings.filter(isUnknownRule);
  const wrongOptions = results.flatMap(
    (result) => result.invalidOptionWarnings
  );
  const problems = [...unknownRules, ...wrongOptions];
  const texts = problems.map(({ text }) => text);
  const uniqueTexts = Array.from(new Set(texts));

  if (uniqueTexts.length > 0) throw new Error(uniqueTexts.join('\n'));
};

const linted = (folder: string, result: LintResult): LintedFile => {
  const { source = '', warnings, parseErrors } = result;
  const path = relative(folder, source);
  const reported = warnings.map(messageOf);
  const selectorErrors = parseErrors.map(selectorErrorOf);
  const messages = [...reported, ...selectorErrors];
  const file: LintedFile = { path, messages };

  return file;
};

/** Lints the files with the extensions of the page's samples; rejects when a rule is unknown or has wrong options. */
export const lintStylelintPage = async (
  folder: string,
  page: RulePage,
  preset: Config
): Promise<LintedFile[]> => {
  const extensions = page.samples.map(({ name }) => extname(name));
  const uniqueExtensions = Array.from(new Set(extensions));
  const files = uniqueExtensions.map((extension) => {
    return `${page.id}/**/*${extension}`;
  });
  const { results } = await stylelint.lint({
    files,
    config: preset,
    cwd: folder
  });

  assertRulesExist(results);

  return results.map((result) => linted(folder, result));
};
