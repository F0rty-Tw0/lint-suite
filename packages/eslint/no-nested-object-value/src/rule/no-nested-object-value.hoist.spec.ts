import assert from 'node:assert/strict';

import { ruleTesterOf } from '@lint-suite/rule-test-support/utils/rule-tester.spec.util.ts';
import type { RuleTester } from 'eslint';

import plugin from '../index.ts';

const rule = plugin.rules?.['no-nested-object-value'];

assert.ok(rule);

const ruleTester = ruleTesterOf();

const suggestedName = (name: string, code: string, output: string): RuleTester.InvalidTestCase => {
  const suggestion: RuleTester.SuggestionOutput = { messageId: 'nestedValue', output };
  const error: RuleTester.TestCaseError = { messageId: 'nestedValue', suggestions: [suggestion] };
  const invalidCase: RuleTester.InvalidTestCase = { name, code, errors: [error] };

  return invalidCase;
};

/** The message still names the constant `box`, but there is no suggestion. */
const namedOnly = (name: string, code: string, value = '{ width }'): RuleTester.InvalidTestCase => {
  const data = { key: 'box', name: 'box', code: value };
  const error: RuleTester.TestCaseError = { messageId: 'nestedValue', data, suggestions: [] };
  const invalidCase: RuleTester.InvalidTestCase = { name, code, errors: [error] };

  return invalidCase;
};

const unnamedData = { key: 'box', name: '<name>', code: '{ width }' };

const switchErrors: RuleTester.TestCaseError[] = [
  { messageId: 'nestedValue', suggestions: 1 },
  { messageId: 'nestedValue', data: unnamedData, suggestions: [] }
];

const invalid: RuleTester.InvalidTestCase[] = [
  suggestedName(
    'hoists above the export of a constant',
    `export const a = { box: { width } };`,
    `const box = { width };\nexport const a = { box: box };`
  ),
  suggestedName(
    'hoists inside a case, which has no block of its own',
    `switch (x) {\n  case 1:\n    g({ box: { width } });\n}`,
    `switch (x) {\n  case 1:\n    const box = { width };\n    g({ box: box });\n}`
  ),
  {
    name: 'prints a name only once for all cases of a switch, which share one scope',
    code: `switch (x) {\n  case 1:\n    g({ box: { width } });\n  case 2:\n    g({ box: { width } });\n}`,
    errors: switchErrors
  },
  namedOnly('suggests nothing for a parameter of an arrow function without a block', `run((width) => g({ box: { width } }));`),
  namedOnly('suggests nothing for a class field', `class A { a = { box: { width } }; }`),
  namedOnly('suggests nothing for a branch without braces', `if (x) g({ box: { width } });`),
  namedOnly('suggests nothing for a call that an operator can skip', `a && g({ box: load().width() });`, 'load().width()')
];

ruleTester.run('no-nested-object-value/no-nested-object-value: hoisting', rule, { valid: [], invalid });
