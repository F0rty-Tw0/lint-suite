import assert from 'node:assert/strict';

import { ruleTesterOf } from '@lint-suite/rule-test-support/utils/rule-tester.spec.util.ts';
import { templateParser } from 'angular-eslint';
import type { ESLint, Linter, RuleTester } from 'eslint';
import type { CompatibleParser } from 'typescript-eslint';

import plugin from '../../../index.ts';

const pluginName = 'lint-suite-angular-template';

const isCompatibleParser = (value: unknown): value is CompatibleParser => {
  const isObject = typeof value === 'object' && value !== null;

  if (!isObject) return false;

  return 'parseForESLint' in value;
};

const registeredRule = plugin.rules?.['bem-class-pattern'];
const parser = isCompatibleParser(templateParser) ? templateParser : null;

assert.ok(registeredRule, 'plugin must register bem-class-pattern');
assert.ok(parser, 'angular-eslint must export a flat config template parser');

const languageOptions: Linter.LanguageOptions = { parser };

export const rule: NonNullable<ESLint.Plugin['rules']>[string] = registeredRule;

export const ruleName = `${pluginName}/bem-class-pattern`;

export const ruleTester = ruleTesterOf(languageOptions);

export const unexpectedClassError = (name: string): RuleTester.TestCaseError => {
  const data = { name };
  const error: RuleTester.TestCaseError = {
    messageId: 'unexpectedClass',
    data
  };

  return error;
};
