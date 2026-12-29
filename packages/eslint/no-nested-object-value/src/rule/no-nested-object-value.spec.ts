import assert from 'node:assert/strict';

import { RuleTester } from 'eslint';
import type { Linter } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, test } from 'vitest';

import plugin from '../index.ts';

const rule = plugin.rules?.['no-nested-object-value'];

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

const nestedValueError = (key: string, name: string, code: string): RuleTester.TestCaseError => {
  const data = { key, name, code };
  const error: RuleTester.TestCaseError = { messageId: 'nestedValue', data };

  return error;
};

const valid: RuleTester.ValidTestCase[] = [
  {
    name: 'allows an empty nested object value',
    code: `const o = { a: {} };`
  },
  {
    name: 'allows an empty array value',
    code: `const o = { a: [] };`
  },
  {
    name: 'allows an array of identifiers',
    code: `const o = { a: [x, y] };`
  },
  {
    name: 'allows a plain member access value',
    code: `const o = { a: b.c };`
  },
  {
    name: 'allows a single call that is not a chain',
    code: `const o = { a: foo.bar() };`
  },
  {
    name: 'skips a property inside a destructuring pattern',
    code: `const { a: { b } } = obj;`
  },
  {
    name: 'exempts nested config inside a decorator argument',
    code: `@Component({ providers: [{ provide: A, useClass: B }] }) class C {}`
  },
  {
    name: 'exempts a config file matched by the configFiles glob',
    code: `const o = { a: { b: 1 } };`,
    filename: '/x/eslint.config.ts'
  },
  {
    name: 'exempts a .config.mts file by default',
    code: `const o = { a: { b: 1 } };`,
    filename: '/x/vitest.config.mts'
  },
  {
    name: 'exempts a .config.cts file by default',
    code: `const o = { a: { b: 1 } };`,
    filename: '/x/vitest.config.cts'
  },
  {
    name: 'exempts a schema file by default',
    code: `const user = z.object({ name: z.string().min(1) });`,
    filename: '/x/user.schema.ts'
  }
];

const hoistsObjectData = { key: 'a', name: 'a', code: '{ b: 1 }' };
const hoistsObjectSuggestion: RuleTester.SuggestionOutput = {
  messageId: 'nestedValue',
  data: hoistsObjectData,
  output: `const a = { b: 1 };\nconst o = { a: a };`
};
const hoistsObjectBaseError = nestedValueError('a', 'a', '{ b: 1 }');
const hoistsObjectErrors: RuleTester.TestCaseError[] = [{ ...hoistsObjectBaseError, suggestions: [hoistsObjectSuggestion] }];

const hoistsArrayData = { key: 'list', name: 'list', code: '[{ x: 1 }]' };
const hoistsArraySuggestion: RuleTester.SuggestionOutput = {
  messageId: 'nestedValue',
  data: hoistsArrayData,
  output: `const list = [{ x: 1 }];\nconst o = { list: list };`
};
const hoistsArrayBaseError = nestedValueError('list', 'list', '[{ x: 1 }]');
const hoistsArrayErrors: RuleTester.TestCaseError[] = [{ ...hoistsArrayBaseError, suggestions: [hoistsArraySuggestion] }];

const hoistsConditionalData = { key: 'a', name: 'a', code: 'cond ? 1 : 2' };
const hoistsConditionalSuggestion: RuleTester.SuggestionOutput = {
  messageId: 'nestedValue',
  data: hoistsConditionalData,
  output: `const a = cond ? 1 : 2;\nconst o = { a: a };`
};
const hoistsConditionalBaseError = nestedValueError('a', 'a', 'cond ? 1 : 2');
const hoistsConditionalErrors: RuleTester.TestCaseError[] = [
  { ...hoistsConditionalBaseError, suggestions: [hoistsConditionalSuggestion] }
];

const hoistsChainedCallData = { key: 'a', name: 'a', code: 'foo().bar()' };
const hoistsChainedCallSuggestion: RuleTester.SuggestionOutput = {
  messageId: 'nestedValue',
  data: hoistsChainedCallData,
  output: `const a = foo().bar();\nconst o = { a: a };`
};
const hoistsChainedCallBaseError = nestedValueError('a', 'a', 'foo().bar()');
const hoistsChainedCallErrors: RuleTester.TestCaseError[] = [
  { ...hoistsChainedCallBaseError, suggestions: [hoistsChainedCallSuggestion] }
];

const crlfObjectSuggestion: RuleTester.SuggestionOutput = {
  messageId: 'nestedValue',
  data: hoistsObjectData,
  output: `x();\r\nconst a = { b: 1 };\r\nconst o = { a: a };`
};
const crlfObjectErrors: RuleTester.TestCaseError[] = [{ ...hoistsObjectBaseError, suggestions: [crlfObjectSuggestion] }];

const noSuggestions: RuleTester.SuggestionOutput[] = [];
const computedKeyBaseError = nestedValueError('computedKey', '<name>', '{ b: 1 }');
const computedKeyErrors: RuleTester.TestCaseError[] = [{ ...computedKeyBaseError, suggestions: noSuggestions }];

const stringKeyBaseError = nestedValueError("'complex-key'", '<name>', '{ b: 1 }');
const stringKeyErrors: RuleTester.TestCaseError[] = [{ ...stringKeyBaseError, suggestions: noSuggestions }];

const shortMessage =
  "Property 'box' holds a nested value inline. Write `const box = { width };` above the statement and use `box` here.";
const shortSuggestion: RuleTester.SuggestionOutput = {
  desc: shortMessage,
  output: `const box = { width };\nconst a = { box: box };`
};
const shortErrors: RuleTester.TestCaseError[] = [{ message: shortMessage, suggestions: [shortSuggestion] }];

const longMessage = "Property 'box' holds a nested value inline. Write `const box = …;` above the statement and use `box` here.";
const longSuggestion: RuleTester.SuggestionOutput = {
  desc: longMessage,
  output: `const box = {\n  width\n};\nconst a = { box: box };`
};
const longErrors: RuleTester.TestCaseError[] = [{ message: longMessage, suggestions: [longSuggestion] }];

const statusMessage =
  "Property 'status' holds a nested value inline. Write `const status = ready ? 1 : 2;` above the statement and use `status` here.";
const statusSuggestion: RuleTester.SuggestionOutput = {
  desc: statusMessage,
  output: `const status = ready ? 1 : 2;\nconst a = { status: status };`
};
const statusErrors: RuleTester.TestCaseError[] = [{ message: statusMessage, suggestions: [statusSuggestion] }];
const globals: Linter.Globals = { status: 'readonly' };
const statusGlobals: Linter.LanguageOptions = { globals };

const otherScopeSuggestion: RuleTester.SuggestionOutput = {
  desc: shortMessage,
  output: `const f = (box) => box;\nconst box = { width };\nconst a = { box: box };`
};
const otherScopeErrors: RuleTester.TestCaseError[] = [{ message: shortMessage, suggestions: [otherScopeSuggestion] }];

const unnamedErrors = (key: string, code = '{ width }'): RuleTester.TestCaseError[] => {
  const message = `Property '${key}' holds a nested value inline. Write \`const <name> = ${code};\` above the statement and use \`<name>\` here.`;

  return [{ message, suggestions: noSuggestions }];
};

const namedBoxError: RuleTester.TestCaseError = { message: shortMessage, suggestions: 1 };
const [unnamedBoxError] = unnamedErrors('box');

assert.ok(unnamedBoxError);

const invalid: RuleTester.InvalidTestCase[] = [
  {
    name: 'prints the constant to write',
    code: `const a = { box: { width } };`,
    output: null,
    errors: shortErrors
  },
  {
    name: 'prints an ellipsis for a value on two lines',
    code: `const a = { box: {\n  width\n} };`,
    output: null,
    errors: longErrors
  },
  {
    name: 'prints a placeholder and suggests nothing for a reserved word',
    code: `const a = { default: { width } };`,
    output: null,
    errors: unnamedErrors('default')
  },
  {
    name: 'prints a placeholder for a string key',
    code: `const a = { 'content-type': { width } };`,
    output: null,
    errors: unnamedErrors("'content-type'")
  },
  {
    name: 'prints a placeholder for a computed key',
    code: `const a = { [name]: { width } };`,
    output: null,
    errors: unnamedErrors('name')
  },
  {
    name: 'prints a placeholder for a name that the statement itself declares',
    code: `const box = { box: { width } };`,
    output: null,
    errors: unnamedErrors('box')
  },
  {
    name: 'prints a placeholder for a name that an outer scope declares',
    code: `import { box } from './box';\nfunction f() { return g({ box: { width } }); }`,
    output: null,
    errors: unnamedErrors('box')
  },
  {
    name: 'prints a placeholder for a name that a parameter inside the statement declares',
    code: `run((box) => g({ box: { width } }));`,
    output: null,
    errors: unnamedErrors('box')
  },
  {
    name: 'prints a placeholder for an undeclared name that the value reads',
    code: `store.setState({ user: { ...user, id } });`,
    output: null,
    errors: unnamedErrors('user', '{ ...user, id }')
  },
  {
    name: 'prints a placeholder for a global that the value reads',
    code: `const a = { status: status ? 1 : 2 };`,
    languageOptions: statusGlobals,
    output: null,
    errors: unnamedErrors('status', 'status ? 1 : 2')
  },
  {
    name: 'prints the name of a global that the file does not read',
    code: `const a = { status: ready ? 1 : 2 };`,
    languageOptions: statusGlobals,
    output: null,
    errors: statusErrors
  },
  {
    name: 'prints a name that only another scope declares',
    code: `const f = (box) => box;\nconst a = { box: { width } };`,
    output: null,
    errors: otherScopeErrors
  },
  {
    name: 'prints a name only once per block',
    code: `const a = [{ box: { width } }, { box: { width } }];`,
    output: null,
    errors: [namedBoxError, unnamedBoxError]
  },
  {
    name: 'prints a name only once for two statements of one block',
    code: `const p = { box: { width } };\nconst q = { box: { width } };`,
    output: null,
    errors: [namedBoxError, unnamedBoxError]
  },
  {
    name: 'prints the same name again in another block',
    code: `function f() { return g({ box: { width } }); }\nfunction h() { return g({ box: { width } }); }`,
    output: null,
    errors: [namedBoxError, namedBoxError]
  },
  {
    name: 'hoists a nested object value',
    code: `const o = { a: { b: 1 } };`,
    output: null,
    errors: hoistsObjectErrors
  },
  {
    name: 'hoists an array containing an object element',
    code: `const o = { list: [{ x: 1 }] };`,
    output: null,
    errors: hoistsArrayErrors
  },
  {
    name: 'hoists a conditional value',
    code: `const o = { a: cond ? 1 : 2 };`,
    output: null,
    errors: hoistsConditionalErrors
  },
  {
    name: 'hoists a chained call value',
    code: `const o = { a: foo().bar() };`,
    output: null,
    errors: hoistsChainedCallErrors
  },
  {
    name: 'hoists with the CRLF line break of a CRLF file',
    code: `x();\r\nconst o = { a: { b: 1 } };`,
    output: null,
    errors: crlfObjectErrors
  },
  {
    name: 'reports without a suggestion for a computed key',
    code: `const o = { [computedKey]: { b: 1 } };`,
    output: null,
    errors: computedKeyErrors
  },
  {
    name: 'reports without a suggestion for a string literal key',
    code: `const o = { 'complex-key': { b: 1 } };`,
    output: null,
    errors: stringKeyErrors
  }
];

ruleTester.run('no-nested-object-value/no-nested-object-value', rule, {
  valid,
  invalid
});
