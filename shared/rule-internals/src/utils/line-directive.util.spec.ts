import assert from 'node:assert/strict';

import { parseSource } from '@lint-suite/rule-test-support/utils/parsed-source.spec.util.ts';
import { test } from 'vitest';

import { hasLineDirective } from './line-directive.util.ts';

const isLastStatementCovered = (code: string): boolean => {
  const { ast, sourceCode } = parseSource(code);
  const statement = ast.body.at(-1);

  assert.ok(statement, 'statement must exist');

  return hasLineDirective([statement], sourceCode);
};

test.each(['// @ts-expect-error', '// @ts-ignore', '// eslint-disable-next-line no-undef', '// oxlint-disable-next-line no-undef'])(
  'finds %s above the node',
  (directive) => {
    assert.equal(isLastStatementCovered(`${directive}\na();`), true);
  }
);

test('finds a directive above an empty line and another comment', () => {
  assert.equal(isLastStatementCovered('// @ts-expect-error\n\n// why\na();'), true);
});

test('finds a directive on the last line of the node', () => {
  assert.equal(isLastStatementCovered('a(\n  b\n); // eslint-disable-line no-undef'), true);
});

test('skips a directive inside the node, for another statement or in another comment', () => {
  assert.equal(isLastStatementCovered('a(\n  // @ts-expect-error\n  b\n);'), false);
  assert.equal(isLastStatementCovered('// @ts-expect-error\na();\nb();'), false);
  assert.equal(isLastStatementCovered('// why\na();'), false);
});
