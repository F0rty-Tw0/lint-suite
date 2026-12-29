import assert from 'node:assert/strict';

import { RuleTester } from 'eslint';
import type { Linter } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, test } from 'vitest';

import plugin from '../index.ts';

const rule = plugin.rules?.['chain-receiver-name'];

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

const errorWithFix = (output: string): RuleTester.TestCaseError => {
  const suggestions: RuleTester.SuggestionOutput[] = [{ messageId: 'extractReceiver', output }];
  const error: RuleTester.TestCaseError = {
    messageId: 'chainReceiver',
    suggestions
  };

  return error;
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
  }
];

ruleTester.run('chain-receiver-name/chain-receiver-name', rule, {
  valid,
  invalid
});
