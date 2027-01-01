import assert from 'node:assert/strict';

import { ruleTesterOf } from '@lint-suite/rule-test-support/utils/rule-tester.spec.util.ts';
import type { RuleTester } from 'eslint';

import plugin from '../index.ts';

const rule = plugin.rules?.['arrow-fits-line'];

assert.ok(rule);

const ruleTester = ruleTesterOf();

const arrowBodyWrappedError: RuleTester.TestCaseError = {
  messageId: 'arrowBodyWrapped'
};

/** Without `output`, the tester fails when the rule fixes the code. */
const reportedOnly = (name: string, code: string): RuleTester.InvalidTestCase => {
  const invalidCase: RuleTester.InvalidTestCase = { name, code, output: null, errors: [arrowBodyWrappedError] };

  return invalidCase;
};

const valid: RuleTester.ValidTestCase[] = [
  {
    name: 'allows a single-line expression body',
    code: `const h = (x) => x.id;`
  },
  {
    name: 'allows a multi-line expression arrow with an object body',
    code: `const i = () => ({\n  a: 1\n});`
  },
  {
    name: 'ignores a block-bodied arrow spanning multiple lines',
    code: `const j = () => {\n  return 1;\n};`
  }
];

const invalid: RuleTester.InvalidTestCase[] = [
  {
    name: 'wraps a multi-line logical-operator body',
    code: `const f = (x) => x.a &&\n  x.b;`,
    output: `const f = (x) => {\n  return x.a &&\n  x.b;\n};`,
    errors: [arrowBodyWrappedError]
  },
  {
    name: 'wraps a multi-line parenthesised body, dropping the parens',
    code: `const g = () => (\n  a &&\n  b\n);`,
    output: `const g = () => {\n  return a &&\n  b;\n};`,
    errors: [arrowBodyWrappedError]
  },
  {
    name: 'wraps with the CRLF line break of a CRLF file',
    code: `a();\r\nconst f = (x) => x.a &&\r\n  x.b;`,
    output: `a();\r\nconst f = (x) => {\r\n  return x.a &&\r\n  x.b;\r\n};`,
    errors: [arrowBodyWrappedError]
  },
  {
    name: 'drops every pair of parentheses around the body',
    code: `const f = () => ((\n a ||\n b\n));`,
    output: `const f = () => {\n  return a ||\n b;\n};`,
    errors: [arrowBodyWrappedError]
  },
  {
    name: 'keeps the parentheses of a call around the arrow',
    code: `run(() => (\n a ||\n b\n));`,
    output: `run(() => {\n  return a ||\n b;\n});`,
    errors: [arrowBodyWrappedError]
  },
  {
    name: 'keeps a comment inside the body',
    code: `const f = () => (\n a || // why\n b\n);`,
    output: `const f = () => {\n  return a || // why\n b;\n};`,
    errors: [arrowBodyWrappedError]
  },
  {
    name: 'keeps a directive for a line between the first and last line of the body',
    code: `const f = () => (\n a ||\n // @ts-expect-error\n b ||\n c\n);`,
    output: `const f = () => {\n  return a ||\n // @ts-expect-error\n b ||\n c;\n};`,
    errors: [arrowBodyWrappedError]
  },
  reportedOnly('does not fix a body with a comment before it in the parentheses', `const f = () => ( // why\n a ||\n b\n);`),
  reportedOnly('does not fix a body with a comment after it in the parentheses', `const f = () => (\n a ||\n b // why\n);`),
  reportedOnly('does not fix a body with a comment between two parentheses', `const f = () => (/* why */ (\n a ||\n b\n));`),
  reportedOnly('does not fix a body below a directive', `const f = () =>\n // @ts-expect-error\n a ||\n b;`),
  reportedOnly('does not fix a body that starts on a line below a directive', `// @ts-ignore\nconst f = () => a ||\n b;`),
  reportedOnly('does not fix a body that ends on a line with a directive', `const f = () => a ||\n b; // eslint-disable-line no-undef`)
];

ruleTester.run('local/arrow-fits-line', rule, { valid, invalid });
