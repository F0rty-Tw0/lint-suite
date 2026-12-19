import assert from 'node:assert/strict';

import { RuleTester } from 'eslint';
import type { ESLint, Linter } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, test } from 'vitest';

import plugin from '../../../index.ts';

const registeredRule = plugin.rules?.['no-inline-return-object'];

assert.ok(registeredRule, 'plugin must register no-inline-return-object');

RuleTester.describe = describe;
RuleTester.it = test;
RuleTester.itOnly = test.only;

const languageOptions: Linter.LanguageOptions = {
  ecmaVersion: 'latest',
  parser: tseslint.parser,
  sourceType: 'module'
};

export const rule: NonNullable<ESLint.Plugin['rules']>[string] = registeredRule;

export const ruleTester = new RuleTester({ languageOptions });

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
