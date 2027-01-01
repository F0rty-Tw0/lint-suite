import stylelintApi from 'stylelint';
import type { Config, LintResult, LinterOptions } from 'stylelint';
import { describe, expect, it } from 'vitest';

import plugin from '../index.ts';
import { ruleName } from './no-unused-classes.ts';
import { fixtureCase, useFixtureWorkingDirectory } from './test/utils/fixture-stylesheet.spec.util.ts';

const lintWith = async (secondary: unknown): Promise<LintResult> => {
  const settings = [true, secondary];
  const rules = { [ruleName]: settings };
  const config: Config = { customSyntax: 'postcss-scss', plugins: [plugin], rules };
  const testCase = fixtureCase('flat', 'card.component.scss');
  const options: LinterOptions = { ...testCase, config };
  const { results } = await stylelintApi.lint(options);
  const [first] = results;

  if (first === undefined) throw new Error('Stylelint returned no result');

  return first;
};

describe('FEATURE: no-unused-classes options', () => {
  useFixtureWorkingDirectory();

  describe('GIVEN valid options', () => {
    it.each([[{}], [{ ignoreClassPatterns: [] }], [{ ignoreClassPatterns: ['^x-'] }], [{ severity: 'warning' }]])(
      'WHEN they are %j THEN the stylesheet is checked',
      async (secondary) => {
        const result = await lintWith(secondary);

        expect(result.invalidOptionWarnings).toStrictEqual([]);
        expect(result.warnings).toHaveLength(1);
      }
    );
  });

  describe('GIVEN invalid options', () => {
    it.each([
      [{ ignoreClassPatterns: '^x-' }],
      [{ ignoreClassPatterns: ['('] }],
      [{ ignoreClassPatterns: [1] }],
      [{ ignoreClassPatterns: [undefined] }],
      [{ unknown: true }],
      ['^x-']
    ])('WHEN they are %j THEN the option is invalid and nothing is checked', async (secondary) => {
      const result = await lintWith(secondary);

      expect(result.invalidOptionWarnings).not.toStrictEqual([]);
      expect(result.warnings).toStrictEqual([]);
    });
  });
});
