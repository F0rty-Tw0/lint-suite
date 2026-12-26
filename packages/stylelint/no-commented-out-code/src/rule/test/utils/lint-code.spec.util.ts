import assert from 'node:assert/strict';

import stylelintApi from 'stylelint';
import type { Config, LintResult } from 'stylelint';

import plugin from '../../../index.ts';
import { ruleName } from '../../no-commented-out-code.ts';

export const lintCode = async (code: string, setting: unknown = true): Promise<LintResult> => {
  const rules = { [ruleName]: setting };
  const config: Config = { customSyntax: 'postcss-scss', plugins: [plugin], rules };
  const { results } = await stylelintApi.lint({ code, config });
  const [first] = results;

  assert.ok(first);

  return first;
};

export const reportedTexts = async (code: string): Promise<string[]> => {
  const { warnings } = await lintCode(code);

  return warnings.map(({ text }) => text);
};
