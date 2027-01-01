import assert from 'node:assert/strict';

import { ruleTesterOf } from '@lint-suite/rule-test-support/utils/rule-tester.spec.util.ts';
import type { RuleTester } from 'eslint';

import plugin from '../index.ts';

const rule = plugin.rules?.['max-condition-operands'];

assert.ok(rule);

const ruleTester = ruleTesterOf();

const tooManyOperandsError = (count: number, max: number): RuleTester.TestCaseError => {
  const data = { count, max };
  const error: RuleTester.TestCaseError = {
    messageId: 'tooManyOperands',
    data
  };

  return error;
};

const valid: RuleTester.ValidTestCase[] = [
  {
    name: 'accepts a condition with 3 operands',
    code: `if (a && b && c) {}`
  },
  {
    name: 'ignores 4 operands in a plain const declaration',
    code: `const x = a && b && c && d;`
  }
];

const invalid: RuleTester.InvalidTestCase[] = [
  {
    name: 'reports a condition with 4 operands',
    code: `if (a && b && c && d) {}`,
    errors: [tooManyOperandsError(4, 3)]
  },
  {
    name: 'reports a condition with 5 operands',
    code: `if (a && b && c && d && e) {}`,
    errors: [tooManyOperandsError(5, 3)]
  }
];

ruleTester.run('max-condition-operands/max-condition-operands', rule, {
  valid,
  invalid
});
