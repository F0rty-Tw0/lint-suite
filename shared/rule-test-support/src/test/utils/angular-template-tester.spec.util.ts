import assert from 'node:assert/strict';

import { templateParser } from 'angular-eslint';
import type { Linter } from 'eslint';
import type { CompatibleParser } from 'typescript-eslint';

import { ruleTesterOf } from './rule-tester.spec.util.ts';

const isCompatibleParser = (value: unknown): value is CompatibleParser => {
  const isObject = typeof value === 'object' && value !== null;

  if (!isObject) return false;

  return 'parseForESLint' in value;
};

const parser = isCompatibleParser(templateParser) ? templateParser : null;

assert.ok(parser, 'angular-eslint must export a flat config template parser');

export const TEMPLATE_LANGUAGE_OPTIONS: Linter.LanguageOptions = { parser };

export const templateTester = ruleTesterOf(TEMPLATE_LANGUAGE_OPTIONS);
