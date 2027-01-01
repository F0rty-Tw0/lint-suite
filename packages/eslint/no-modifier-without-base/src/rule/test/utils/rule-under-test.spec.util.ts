import assert from 'node:assert/strict';

import { templateTester } from '@lint-suite/rule-test-support/utils/angular-template-tester.spec.util.ts';
import type { ESLint, RuleTester } from 'eslint';

import plugin from '../../../index.ts';

const pluginName = 'lint-suite-angular-template';

const registeredRule = plugin.rules?.['no-modifier-without-base'];

assert.ok(registeredRule, 'plugin must register no-modifier-without-base');

export const rule: NonNullable<ESLint.Plugin['rules']>[string] = registeredRule;

export const ruleName = `${pluginName}/no-modifier-without-base`;

export const ruleTester = templateTester;

export const missingBaseError = (name: string, base: string): RuleTester.TestCaseError => {
  const data = { name, base };
  const error: RuleTester.TestCaseError = { messageId: 'missingBase', data };

  return error;
};
