import assert from 'node:assert/strict';

import { ruleTesterOf } from '@lint-suite/rule-test-support/utils/rule-tester.spec.util.ts';
import type { RuleTester } from 'eslint';

import plugin from '../index.ts';

const rule = plugin.rules?.['no-spread-expression'];

assert.ok(rule);

const ruleTester = ruleTesterOf();

const spreadExpressionError: RuleTester.TestCaseError = {
  messageId: 'spreadExpression'
};

/** The tester fails when the rule gives a suggestion for the code. */
const reportedOnly = (name: string, code: string): RuleTester.InvalidTestCase => {
  const error: RuleTester.TestCaseError = { messageId: 'spreadExpression', suggestions: [] };
  const invalidCase: RuleTester.InvalidTestCase = { name, code, errors: [error] };

  return invalidCase;
};

const valid: RuleTester.ValidTestCase[] = [
  {
    name: 'allows spreading an identifier into a call',
    code: `f(...args);`
  },
  {
    name: 'allows spreading a member access into a call',
    code: `f(...obj.args);`
  },
  {
    name: 'allows spreading a member access into an array literal',
    code: `const a = [...arr.items];`
  },
  {
    name: 'allows spreading a member access into an object literal',
    code: `const o = { ...obj.props };`
  }
];

const callSpreadArgumentSuggestion: RuleTester.SuggestionOutput = {
  messageId: 'spreadExpression',
  output: `const spread = getArgs();\nf(...spread);`
};
const callSpreadArgumentErrors: RuleTester.TestCaseError[] = [
  { ...spreadExpressionError, suggestions: [callSpreadArgumentSuggestion] }
];

const callSpreadArraySuggestion: RuleTester.SuggestionOutput = {
  messageId: 'spreadExpression',
  output: `const spread = getItems();\nconst a = [...spread];`
};
const callSpreadArrayErrors: RuleTester.TestCaseError[] = [{ ...spreadExpressionError, suggestions: [callSpreadArraySuggestion] }];

const objectLiteralSpreadSuggestion: RuleTester.SuggestionOutput = {
  messageId: 'spreadExpression',
  output: `const spread = { a: 1 };\nconst o = { ...spread };`
};
const objectLiteralSpreadErrors: RuleTester.TestCaseError[] = [
  { ...spreadExpressionError, suggestions: [objectLiteralSpreadSuggestion] }
];

const enclosingIndentSuggestion: RuleTester.SuggestionOutput = {
  messageId: 'spreadExpression',
  output: `function f() {\n  const spread = getItems();\n  return [...spread];\n}`
};
const enclosingIndentErrors: RuleTester.TestCaseError[] = [{ ...spreadExpressionError, suggestions: [enclosingIndentSuggestion] }];

const crlfSuggestion: RuleTester.SuggestionOutput = {
  messageId: 'spreadExpression',
  output: `x();\r\nconst spread = getArgs();\r\nf(...spread);`
};
const crlfErrors: RuleTester.TestCaseError[] = [{ ...spreadExpressionError, suggestions: [crlfSuggestion] }];

const onceSuggestion: RuleTester.SuggestionOutput = {
  messageId: 'spreadExpression',
  output: `const spread = load();\nrun(...spread, ...other());`
};

const suggested = (name: string, code: string, output: string): RuleTester.InvalidTestCase => {
  const suggestion: RuleTester.SuggestionOutput = { messageId: 'spreadExpression', output };
  const error: RuleTester.TestCaseError = { ...spreadExpressionError, suggestions: [suggestion] };
  const invalidCase: RuleTester.InvalidTestCase = { name, code, errors: [error] };

  return invalidCase;
};

const messageWith = (code: string): string => {
  return `Spread argument is an inline expression. Write \`const <name> = ${code};\` above the statement and spread \`<name>\`.`;
};

const shortMessage = messageWith('list ?? []');
const shortSuggestion: RuleTester.SuggestionOutput = {
  desc: shortMessage,
  output: `const spread = list ?? [];\nconst a = [...(spread)];`
};
const shortErrors: RuleTester.TestCaseError[] = [{ message: shortMessage, suggestions: [shortSuggestion] }];

const longMessage = messageWith('…');
const longSuggestion: RuleTester.SuggestionOutput = {
  desc: longMessage,
  output: `const spread = list ??\n  [];\nconst a = [...(spread)];`
};
const longErrors: RuleTester.TestCaseError[] = [{ message: longMessage, suggestions: [longSuggestion] }];

const onceErrors: RuleTester.TestCaseError[] = [
  { ...spreadExpressionError, suggestions: [onceSuggestion] },
  { ...spreadExpressionError, suggestions: [] }
];

const invalid: RuleTester.InvalidTestCase[] = [
  {
    name: 'prints the constant to write',
    code: `const a = [...(list ?? [])];`,
    output: null,
    errors: shortErrors
  },
  {
    name: 'prints an ellipsis for an argument on two lines',
    code: `const a = [...(list ??\n  [])];`,
    output: null,
    errors: longErrors
  },
  {
    name: 'hoists a call spread into a call argument',
    code: `f(...getArgs());`,
    output: null,
    errors: callSpreadArgumentErrors
  },
  {
    name: 'hoists a call spread inside an array literal',
    code: `const a = [...getItems()];`,
    output: null,
    errors: callSpreadArrayErrors
  },
  {
    name: 'hoists an object literal spread',
    code: `const o = { ...{ a: 1 } };`,
    output: null,
    errors: objectLiteralSpreadErrors
  },
  {
    name: 'keeps the enclosing indentation when hoisting inside a function',
    code: `function f() {\n  return [...getItems()];\n}`,
    output: null,
    errors: enclosingIndentErrors
  },
  {
    name: 'hoists with the CRLF line break of a CRLF file',
    code: `x();\r\nf(...getArgs());`,
    output: null,
    errors: crlfErrors
  },
  suggested(
    'hoists above the export of a constant',
    `export const a = [...getItems()];`,
    `const spread = getItems();\nexport const a = [...spread];`
  ),
  suggested('keeps the parentheses around a comma expression', `f(...(a, b));`, `const spread = (a, b);\nf(...(spread));`),
  suggested(
    'hoists names from a branch of a conditional expression',
    `const o = x ? [...(a ?? b)] : [];`,
    `const spread = a ?? b;\nconst o = x ? [...(spread)] : [];`
  ),
  {
    name: 'suggests the name only once per block',
    code: `run(...load(), ...other());`,
    errors: onceErrors
  },
  reportedOnly('suggests nothing when a constant has the name', `const spread = 1;\nrun(...load(spread));`),
  reportedOnly('suggests nothing for a parameter of an arrow function without a block', `run((x) => [...x.values()]);`),
  reportedOnly('suggests nothing for a loop body without braces', `for (const x of xs) f(...load(x));`),
  reportedOnly('suggests nothing for a call that a conditional expression can skip', `const o = x ? [...load()] : [];`),
  reportedOnly('suggests nothing for a list spread that an operator can skip', `b && run(...[...b, 1]);`),
  reportedOnly('suggests nothing for a call that an optional call can skip', `a?.b(...load());`)
];

ruleTester.run('no-spread-expression/no-spread-expression', rule, {
  valid,
  invalid
});
