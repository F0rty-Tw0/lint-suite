import assert from 'node:assert/strict';

import { RuleTester } from 'eslint';
import type { Linter } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, test } from 'vitest';

import plugin from '../index.ts';

const rule = plugin.rules?.['ternary-branch-shape'];

assert.ok(rule);

RuleTester.describe = describe;
RuleTester.it = test;
RuleTester.itOnly = test.only;

const languageOptions: Linter.LanguageOptions = {
  ecmaVersion: 'latest',
  parser: tseslint.parser,
  sourceType: 'module'
};

const ruleTester = new RuleTester({ languageOptions });

const branchError = (branch: string, code: string): RuleTester.TestCaseError => {
  const data = { branch, code };
  const error: RuleTester.TestCaseError = { messageId: 'ternaryBranch', data };

  return error;
};

const messageWith = (code: string): string => {
  return `Ternary consequent must be a name, literal, or plain member access. Write \`const <name> = ${code};\` above the statement and use \`<name>\`. If it may only run on this side, use an \`if\` guard instead of the ternary.`;
};

const shortErrors: RuleTester.TestCaseError[] = [{ message: messageWith('load()') }];
const longErrors: RuleTester.TestCaseError[] = [{ message: messageWith('…') }];

const valid: RuleTester.ValidTestCase[] = [
  {
    name: 'accepts identifiers in both branches',
    code: `cond ? a : b;`
  },
  {
    name: 'accepts literals in both branches',
    code: `cond ? 1 : 'x';`
  },
  {
    name: 'accepts a template literal branch',
    code: 'cond ? `a` : b;'
  },
  {
    name: 'accepts a plain member chain of any depth',
    code: `cond ? a.b.c : d;`
  },
  {
    name: 'accepts a computed member access with no call',
    code: `cond ? a[b] : c;`
  },
  {
    name: 'accepts a unary minus over a literal',
    code: `cond ? -1 : 2;`
  }
];

const invalid: RuleTester.InvalidTestCase[] = [
  {
    name: 'prints the constant to write',
    code: `isReady ? load() : null;`,
    errors: shortErrors
  },
  {
    name: 'prints an ellipsis for a branch on two lines',
    code: `isReady ? load(\n  key\n) : null;`,
    errors: longErrors
  },
  {
    name: 'reports a call expression in the consequent',
    code: `cond ? foo() : b;`,
    errors: [branchError('consequent', 'foo()')]
  },
  {
    name: 'reports a binary expression in the alternate',
    code: `cond ? a : b + c;`,
    errors: [branchError('alternate', 'b + c')]
  },
  {
    name: 'reports a member chain with a call in the object chain',
    code: `cond ? a.b().c : d;`,
    errors: [branchError('consequent', 'a.b().c')]
  },
  {
    name: 'reports a unary expression whose argument is not a literal',
    code: `cond ? -x : y;`,
    errors: [branchError('consequent', '-x')]
  },
  {
    name: 'reports both branches when both are calls',
    code: `cond ? foo() : bar();`,
    errors: [branchError('consequent', 'foo()'), branchError('alternate', 'bar()')]
  }
];

ruleTester.run('ternary-branch-shape/ternary-branch-shape', rule, {
  valid,
  invalid
});
