import { sep } from 'node:path';

import type {
  ExampleReport,
  ExampleSide,
  LintMessage,
  LintedFile,
  RuleExample,
  RulePage
} from '../common/rule-docs.type.ts';
import { inExampleFolder, sideFolderOf } from './example-folder.ts';
import { lintEslintPage } from './lint-eslint-page.ts';
import { lintStylelintPage } from './lint-stylelint-page.ts';

const SIDES: ExampleSide[] = ['wrong', 'right'];

const lintPage = async (
  folder: string,
  page: RulePage
): Promise<LintedFile[]> => {
  const { id, preset } = page;

  if (preset.linter === 'eslint') {
    return lintEslintPage(folder, id, preset.config);
  }

  return lintStylelintPage(folder, page, preset.config);
};

const textOf = ({ rule, text }: LintMessage): string => {
  return `${rule ?? 'no rule'}: ${text}`;
};

const reportOf = (
  rule: string,
  side: ExampleSide,
  messages: LintMessage[]
): ExampleReport => {
  const own = messages.filter((message) => message.rule === rule);
  const hasParseError = messages.some(({ isParseError }) => isParseError);
  const report: ExampleReport = {
    rule,
    side,
    ownReports: own.length,
    hasParseError,
    messages: messages.map(textOf)
  };

  return report;
};

const reportsOf = (
  files: LintedFile[],
  page: RulePage,
  rule: string
): ExampleReport[] => {
  return SIDES.map((side) => {
    const sideFolder = `${sideFolderOf(page, rule, side)}${sep}`;
    const own = files.filter(({ path }) => path.startsWith(sideFolder));
    const messages = own.flatMap((file) => file.messages);

    return reportOf(rule, side, messages);
  });
};

/** Lints both sides of each example with the preset of the page; a side has one report over all its files. */
export const lintExamples = async (
  page: RulePage,
  examples: RuleExample[]
): Promise<ExampleReport[]> => {
  if (examples.length === 0) return [];

  return inExampleFolder(page, examples, async (folder) => {
    const files = await lintPage(folder, page);

    return examples.flatMap(({ rule }) => reportsOf(files, page, rule));
  });
};
