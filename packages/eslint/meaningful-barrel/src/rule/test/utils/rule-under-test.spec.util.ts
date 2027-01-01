import assert from 'node:assert/strict';

import { ruleTesterOf } from '@lint-suite/rule-test-support/utils/rule-tester.spec.util.ts';
import type { ESLint, RuleTester } from 'eslint';

import plugin from '../../../index.ts';

const pluginRule = plugin.rules?.['meaningful-barrel'];

assert.ok(pluginRule);

export const rule: NonNullable<ESLint.Plugin['rules']>[string] = pluginRule;

export const ruleTester = ruleTesterOf();

export const reportAt = (messageId: string, source: string, line: number): RuleTester.TestCaseError => {
  const data = { source };
  const error: RuleTester.TestCaseError = { messageId, data, line };

  return error;
};
