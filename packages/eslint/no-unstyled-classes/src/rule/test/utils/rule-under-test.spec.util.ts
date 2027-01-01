import assert from 'node:assert/strict';

import { TEMPLATE_LANGUAGE_OPTIONS, templateTester } from '@lint-suite/rule-test-support/utils/angular-template-tester.spec.util.ts';
import type { ESLint, Linter, RuleTester } from 'eslint';

import plugin from '../../../index.ts';

const pluginName = 'lint-suite-angular-template';

const registeredRule = plugin.rules?.['no-unstyled-classes'];

assert.ok(registeredRule, 'plugin must register no-unstyled-classes');

export const rule: NonNullable<ESLint.Plugin['rules']>[string] = registeredRule;

export const ruleName = `${pluginName}/no-unstyled-classes`;

const plugins: Linter.Config['plugins'] = { [pluginName]: plugin };

export const templateConfig: Linter.Config = {
  files: ['**/*.html'],
  languageOptions: TEMPLATE_LANGUAGE_OPTIONS,
  plugins
};

export const ruleTester = templateTester;

export const unstyledClassError = (name: string): RuleTester.TestCaseError => {
  const data = { name };
  const error: RuleTester.TestCaseError = { messageId: 'unstyledClass', data };

  return error;
};
