import assert from 'node:assert/strict';

import { templateTester } from '@lint-suite/rule-test-support/utils/angular-template-tester.spec.util.ts';
import type { ESLint, RuleTester } from 'eslint';

import plugin from '../../../index.ts';

const pluginName = 'lint-suite-angular-template';

const registeredRule = plugin.rules?.['bem-class-pattern'];

assert.ok(registeredRule, 'plugin must register bem-class-pattern');

export const rule: NonNullable<ESLint.Plugin['rules']>[string] = registeredRule;

export const ruleName = `${pluginName}/bem-class-pattern`;

export const ruleTester = templateTester;

export const unexpectedClassError = (name: string): RuleTester.TestCaseError => {
  const data = { name };
  const error: RuleTester.TestCaseError = {
    messageId: 'unexpectedClass',
    data
  };

  return error;
};
