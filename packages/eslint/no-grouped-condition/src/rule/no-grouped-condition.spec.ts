import assert from 'node:assert/strict';

import { ruleTesterOf } from '@lint-suite/rule-test-support/utils/rule-tester.spec.util.ts';
import type { RuleTester } from 'eslint';

import plugin from '../index.ts';

const rule = plugin.rules?.['no-grouped-condition'];

assert.ok(rule);

const ruleTester = ruleTesterOf();

const hoistSuggestion = (output: string): RuleTester.SuggestionOutput => {
  const suggestion: RuleTester.SuggestionOutput = {
    messageId: 'hoistGroup',
    output
  };

  return suggestion;
};

const groupedConditionError = (output: string): RuleTester.TestCaseError => {
  const suggestions = [hoistSuggestion(output)];
  const error: RuleTester.TestCaseError = {
    messageId: 'groupedCondition',
    suggestions
  };

  return error;
};

/** The tester fails when the rule gives a suggestion for the code. */
const reportedOnly = (name: string, code: string): RuleTester.InvalidTestCase => {
  const error: RuleTester.TestCaseError = { messageId: 'groupedCondition', suggestions: [] };
  const invalidCase: RuleTester.InvalidTestCase = { name, code, errors: [error] };

  return invalidCase;
};

const valid: RuleTester.ValidTestCase[] = [
  {
    name: 'ignores same-operator nesting',
    code: `if (a || b || c) {}`
  },
  {
    name: 'ignores a grouped condition inside a while loop',
    code: `while (a && (b || c)) {}`
  }
];

const onceErrors: RuleTester.TestCaseError[] = [
  groupedConditionError(`const isGroup = b || c;\nif (a && (isGroup)) {}\nif (d && (e || f)) {}`),
  { messageId: 'groupedCondition', suggestions: [] }
];

const invalid: RuleTester.InvalidTestCase[] = [
  {
    name: 'reports a grouped condition inside an if statement',
    code: `if (a && (b || c)) {}`,
    errors: [groupedConditionError(`const isGroup = b || c;\nif (a && (isGroup)) {}`)]
  },
  {
    name: 'reports a grouped condition inside a const declaration',
    code: `const result = a && (b || c);`,
    errors: [groupedConditionError(`const isGroup = b || c;\nconst result = a && (isGroup);`)]
  },
  {
    name: 'reports a leading group before a differing operator',
    code: `if ((a || b) && c) {}`,
    errors: [groupedConditionError(`const isGroup = a || b;\nif ((isGroup) && c) {}`)]
  },
  {
    name: 'hoists with the CRLF line break of a CRLF file',
    code: `x();\r\nif (a && (b || c)) {}`,
    errors: [groupedConditionError(`x();\r\nconst isGroup = b || c;\r\nif (a && (isGroup)) {}`)]
  },
  {
    name: 'copies only the indentation above a statement in the middle of a line',
    code: `function f() { if (a && (b || c)) {} }`,
    errors: [groupedConditionError(`function f() { const isGroup = b || c;\nif (a && (isGroup)) {} }`)]
  },
  {
    name: 'hoists above the export of a constant',
    code: `export const x = a && (b || c);`,
    errors: [groupedConditionError(`const isGroup = b || c;\nexport const x = a && (isGroup);`)]
  },
  {
    name: 'hoists a call from a leading group, which always runs',
    code: `if ((load() || b) && c) {}`,
    errors: [groupedConditionError(`const isGroup = load() || b;\nif ((isGroup) && c) {}`)]
  },
  {
    name: 'suggests the name only once per block',
    code: `if (a && (b || c)) {}\nif (d && (e || f)) {}`,
    errors: onceErrors
  },
  reportedOnly('suggests nothing when a constant has the name', `const isGroup = 1;\nif (a && (b || c)) {}`),
  reportedOnly('suggests nothing for a call that the condition can skip', `if (a && (load() || c)) {}`),
  reportedOnly('suggests nothing for a member read that the condition can skip', `if (a && (a.b || c)) {}`),
  reportedOnly('suggests nothing for an in check that the condition can skip', `if (b && ('x' in b || a)) {}`),
  reportedOnly('suggests nothing for an instanceof check that the condition can skip', `if (B && (v instanceof B || a)) {}`),
  reportedOnly('suggests nothing for an else-if', `if (x) {} else if (a && (b || c)) {}`),
  reportedOnly('suggests nothing for a later constant of a declaration', `const x = 1, y = a && (x || c);`),
  reportedOnly('suggests nothing for an if without a block around it', `while (x) if (a && (b || c)) {}`)
];

ruleTester.run('no-grouped-condition/no-grouped-condition', rule, {
  valid,
  invalid
});
