import assert from 'node:assert/strict';

import { templateParser } from 'angular-eslint';
import { RuleTester } from 'eslint';
import type { ESLint, Linter } from 'eslint';
import tseslint from 'typescript-eslint';
import type { CompatibleParser } from 'typescript-eslint';
import { describe, test } from 'vitest';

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

RuleTester.describe = describe;
RuleTester.it = test;
RuleTester.itOnly = test.only;

export const rule: NonNullable<ESLint.Plugin['rules']>[string] = registeredRule;

const scriptOptions: Linter.LanguageOptions = { ecmaVersion: 'latest', parser: tseslint.parser, sourceType: 'module' };
const templateOptions: Linter.LanguageOptions = { parser: angularParser };

export const scriptTester = new RuleTester({ languageOptions: scriptOptions });

export const templateTester = new RuleTester({ languageOptions: templateOptions });

export const reportedAt = (code: string, ...places: Partial<RuleTester.TestCaseError>[]): RuleTester.InvalidTestCase => {
  const errors = places.map((place) => {
    const error: RuleTester.TestCaseError = { messageId: 'commentedOutCode', ...place };

    return error;
  });
  const testCase: RuleTester.InvalidTestCase = { code, errors };

  return testCase;
};
