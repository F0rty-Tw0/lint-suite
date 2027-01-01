import assert from 'node:assert/strict';

import { ruleTesterOf } from '@lint-suite/rule-test-support/utils/rule-tester.spec.util.ts';
import type { ESLint, RuleTester } from 'eslint';

import plugin from '../../../index.ts';

const registeredRule = plugin.rules?.['no-commented-out-code'];

assert.ok(registeredRule, 'plugin must register no-commented-out-code');

export const rule: NonNullable<ESLint.Plugin['rules']>[string] = registeredRule;

export const scriptTester = ruleTesterOf();

export const reportedAt = (code: string, ...places: Partial<RuleTester.TestCaseError>[]): RuleTester.InvalidTestCase => {
  const errors = places.map((place) => {
    const error: RuleTester.TestCaseError = { messageId: 'commentedOutCode', ...place };

    return error;
  });
  const testCase: RuleTester.InvalidTestCase = { code, errors };

  return testCase;
};
