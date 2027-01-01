import assert from 'node:assert/strict';

import { ruleTesterOf } from '@lint-suite/rule-test-support/utils/rule-tester.spec.util.ts';
import { templateParser } from 'angular-eslint';
import type { ESLint, Linter, RuleTester } from 'eslint';
import type { CompatibleParser } from 'typescript-eslint';

import plugin from '../../../index.ts';

const isCompatibleParser = (value: unknown): value is CompatibleParser => {
  const isObject = typeof value === 'object' && value !== null;

  if (!isObject) return false;

  return 'parseForESLint' in value;
};

const registeredRule = plugin.rules?.['no-commented-out-code'];
const angularParser = isCompatibleParser(templateParser) ? templateParser : null;

assert.ok(registeredRule, 'plugin must register no-commented-out-code');
assert.ok(angularParser, 'angular-eslint must export a flat config template parser');

export const rule: NonNullable<ESLint.Plugin['rules']>[string] = registeredRule;

const templateOptions: Linter.LanguageOptions = { parser: angularParser };

export const scriptTester = ruleTesterOf();

export const templateTester = ruleTesterOf(templateOptions);

export const reportedAt = (code: string, ...places: Partial<RuleTester.TestCaseError>[]): RuleTester.InvalidTestCase => {
  const errors = places.map((place) => {
    const error: RuleTester.TestCaseError = { messageId: 'commentedOutCode', ...place };

    return error;
  });
  const testCase: RuleTester.InvalidTestCase = { code, errors };

  return testCase;
};
