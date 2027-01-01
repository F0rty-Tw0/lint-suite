import assert from 'node:assert/strict';

import { ruleTesterOf } from '@lint-suite/rule-test-support/utils/rule-tester.spec.util.ts';
import type { RuleTester } from 'eslint';

import plugin from '../index.ts';

const rule = plugin.rules?.['chain-fits-line'];

assert.ok(rule);

const ruleTester = ruleTesterOf();

const chainWrappedError: RuleTester.TestCaseError = {
  messageId: 'chainWrapped'
};

const valid: RuleTester.ValidTestCase[] = [
  {
    name: 'accepts a two-call chain on one line',
    code: `a.b().c();`
  },
  {
    name: 'accepts a single call with a multi-line callback argument',
    code: `items\n  .map((x) => {\n  return x;\n});`
  },
  {
    name: 'accepts a single call',
    code: `foo.bar();`
  }
];

const invalid: RuleTester.InvalidTestCase[] = [
  {
    name: 'reports a two-call chain wrapped across lines',
    code: `a\n  .b()\n  .c();`,
    errors: [chainWrappedError]
  },
  {
    name: 'reports a chain where only the last call wraps to a new line',
    code: `a.b().c()\n  .d();`,
    errors: [chainWrappedError]
  }
];

ruleTester.run('chain-fits-line/chain-fits-line', rule, { valid, invalid });
