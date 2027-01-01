import assert from 'node:assert/strict';

import { ruleTesterOf } from '@lint-suite/rule-test-support/utils/rule-tester.spec.util.ts';
import type { RuleTester } from 'eslint';

import plugin from '../index.ts';

const rule = plugin.rules?.['chain-receiver-name'];

assert.ok(rule);

const ruleTester = ruleTesterOf();

const errorWithFix = (output: string): RuleTester.TestCaseError => {
  const suggestions: RuleTester.SuggestionOutput[] = [{ messageId: 'extractReceiver', output }];
  const error: RuleTester.TestCaseError = {
    messageId: 'chainReceiver',
    suggestions
  };

  return error;
};

/** The tester fails when the rule gives a suggestion for the code. */
const reportedOnly = (name: string, code: string): RuleTester.InvalidTestCase => {
  const error: RuleTester.TestCaseError = { messageId: 'chainReceiver', suggestions: [] };
  const invalidCase: RuleTester.InvalidTestCase = { name, code, errors: [error] };

  return invalidCase;
};

const valid: RuleTester.ValidTestCase[] = [
  {
    name: 'accepts a chain rooted at a plain member access',
    code: `a.b.c;`
  },
  {
    name: 'accepts a chain rooted at a call expression',
    code: `foo().bar;`
  },
  {
    name: 'accepts a chain rooted at this',
    code: `this.value;`
  }
];

const messageWith = (code: string): string => {
  return `Call chain starts from an inline expression. Write \`const <name> = ${code};\` above the statement and start the chain from \`<name>\`.`;
};

const shortSuggestion: RuleTester.SuggestionOutput = {
  messageId: 'extractReceiver',
  output: `const value = list ?? [];\n(value).length;`
};
const shortErrors: RuleTester.TestCaseError[] = [{ message: messageWith('list ?? []'), suggestions: [shortSuggestion] }];

const longSuggestion: RuleTester.SuggestionOutput = {
  messageId: 'extractReceiver',
  output: `const value = list ??\n  [];\n(value).length;`
};
const longErrors: RuleTester.TestCaseError[] = [{ message: messageWith('…'), suggestions: [longSuggestion] }];

const invalid: RuleTester.InvalidTestCase[] = [
  {
    name: 'prints the constant to write',
    code: `(list ?? []).length;`,
    output: null,
    errors: shortErrors
  },
  {
    name: 'prints an ellipsis for a receiver on two lines',
    code: `(list ??\n  []).length;`,
    output: null,
    errors: longErrors
  },
  {
    name: 'reports and fixes a logical expression receiver',
    code: `(a || b).c;`,
    output: null,
    errors: [errorWithFix(`const value = a || b;\n(value).c;`)]
  },
  {
    name: 'reports and fixes a conditional expression receiver',
    code: `(a ? b : c).d;`,
    output: null,
    errors: [errorWithFix(`const value = a ? b : c;\n(value).d;`)]
  },
  {
    name: 'reports and fixes an object expression receiver',
    code: `({ a: 1 }).b;`,
    output: null,
    errors: [errorWithFix(`const value = { a: 1 };\n(value).b;`)]
  },
  {
    name: 'reports and fixes an array expression receiver',
    code: `[1, 2].length;`,
    output: null,
    errors: [errorWithFix(`const value = [1, 2];\nvalue.length;`)]
  },
  {
    name: 'reports and fixes an await expression receiver',
    code: `async function f() {\n  (await a).b;\n}`,
    output: null,
    errors: [errorWithFix(`async function f() {\n  const value = await a;\n  (value).b;\n}`)]
  },
  {
    name: 'reports and fixes a binary expression receiver',
    code: `(a + b).c;`,
    output: null,
    errors: [errorWithFix(`const value = a + b;\n(value).c;`)]
  },
  {
    name: 'reports and fixes a template literal receiver',
    code: '`${a}`.length;',
    output: null,
    errors: [errorWithFix('const value = `${a}`;\nvalue.length;')]
  },
  {
    name: 'hoists with the CRLF line break of a CRLF file',
    code: `a();\r\n(a || b).c;`,
    output: null,
    errors: [errorWithFix(`a();\r\nconst value = a || b;\r\n(value).c;`)]
  },
  {
    name: 'hoists above the export of a constant',
    code: `export const x = (a || b).c;`,
    errors: [errorWithFix(`const value = a || b;\nexport const x = (value).c;`)]
  },
  {
    name: 'hoists inside a case, which has no block of its own',
    code: `switch (x) {\n  case 1:\n    (a || b).c;\n}`,
    errors: [errorWithFix(`switch (x) {\n  case 1:\n    const value = a || b;\n    (value).c;\n}`)]
  },
  {
    name: 'hoists inside a namespace',
    code: `namespace N {\n  (a || b).c;\n}`,
    errors: [errorWithFix(`namespace N {\n  const value = a || b;\n  (value).c;\n}`)]
  },
  {
    name: 'hoists the list of a for-of loop, which is read once',
    code: `for (const x of (a || b).c) {}`,
    errors: [errorWithFix(`const value = a || b;\nfor (const x of (value).c) {}`)]
  },
  {
    name: 'hoists names from the right side of an operator',
    code: `a && (b || c).d;`,
    errors: [errorWithFix(`const value = b || c;\na && (value).d;`)]
  },
  reportedOnly('suggests nothing for a parameter of an arrow function without a block', `run((x) => (x || b).c);`),
  reportedOnly('suggests nothing for a default value', `function f(x, y = (x || b).c) {}`),
  reportedOnly('suggests nothing for a class field', `class A { x = (this.a || b).c; }`),
  reportedOnly('suggests nothing for the test of a loop', `while ((a || b).c) {}`),
  reportedOnly('suggests nothing for a branch without braces', `if (x) (a || b).c;`),
  reportedOnly('suggests nothing for an else-if', `if (x) {} else if ((a || b).c) {}`),
  reportedOnly('suggests nothing for a later constant of a declaration', `const x = 1, y = (x || b).c;`),
  reportedOnly('suggests nothing for a call that an operator can skip', `a && (load() || c).d;`),
  reportedOnly('suggests nothing for a member read that an operator can skip', `a && (a.b || c).d;`)
];

ruleTester.run('chain-receiver-name/chain-receiver-name', rule, {
  valid,
  invalid
});
