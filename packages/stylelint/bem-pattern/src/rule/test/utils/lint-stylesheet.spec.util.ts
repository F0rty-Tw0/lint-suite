import assert from 'node:assert/strict';

import stylelintApi from 'stylelint';
import type { Config, LintResult, LinterOptions } from 'stylelint';

import plugin from '../../../index.ts';
import { ruleName } from '../../bem-pattern.ts';
import type { RuleOptions } from '../../common/bem-pattern.type.ts';

type StylesheetRun = {
  readonly code: string;
  readonly settings: unknown;
  readonly file?: string | null;
};

const FILE = 'table.component.scss';

export const lintStylesheet = async (
  run: StylesheetRun
): Promise<LintResult> => {
  const { code, settings, file = FILE } = run;
  const rules = { [ruleName]: settings };
  const plugins = [plugin];
  const config: Config = { customSyntax: 'postcss-scss', plugins, rules };
  const unnamed: LinterOptions = { code, config };
  const named: LinterOptions = { ...unnamed, codeFilename: file ?? '' };
  const options = file === null ? unnamed : named;
  const { results } = await stylelintApi.lint(options);
  const [first] = results;

  assert.ok(first);

  return first;
};

export const textsOf = (result: LintResult): string[] => {
  return result.warnings.map((warning) => warning.text);
};

export const reportedTexts = async (
  source: string,
  options: RuleOptions = {},
  file: string = FILE
): Promise<string[]> => {
  const code = source.replaceAll('{}', '{ color: red; }');
  const settings = [true, options];
  const result = await lintStylesheet({ code, settings, file });

  assert.deepEqual(result.invalidOptionWarnings, []);

  return textsOf(result);
};
