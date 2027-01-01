import assert from 'node:assert/strict';

import { ruleTesterOf } from '@lint-suite/rule-test-support/utils/rule-tester.spec.util.ts';
import type { ESLint, RuleTester } from 'eslint';

import plugin from '../../../index.ts';

const registeredRule = plugin.rules?.['no-inline-return-object'];

assert.ok(registeredRule, 'plugin must register no-inline-return-object');

export const rule: NonNullable<ESLint.Plugin['rules']>[string] = registeredRule;

export const ruleTester = ruleTesterOf();

export const inlineReturnObjectError: RuleTester.TestCaseError = {
  messageId: 'inlineReturnObject'
};

export const fixed = (name: string, code: string, output: string): RuleTester.InvalidTestCase => {
  const testCase: RuleTester.InvalidTestCase = { name, code, output, errors: [inlineReturnObjectError] };

  return testCase;
};

export const suggested = (name: string, code: string, output: string): RuleTester.InvalidTestCase => {
  const suggestion: RuleTester.SuggestionOutput = { messageId: 'inlineReturnObject', output };
  const error: RuleTester.TestCaseError = { ...inlineReturnObjectError, suggestions: [suggestion] };
  const testCase: RuleTester.InvalidTestCase = { name, code, output: null, errors: [error] };

  return testCase;
};

// RuleTester fails a case whose error has a suggestion that the case does not list.
export const reportedOnly = (name: string, code: string): RuleTester.InvalidTestCase => {
  const testCase: RuleTester.InvalidTestCase = { name, code, output: null, errors: [inlineReturnObjectError] };

  return testCase;
};
