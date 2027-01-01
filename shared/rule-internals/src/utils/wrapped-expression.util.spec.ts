import assert from 'node:assert/strict';

import type { ParsedSource } from '@lint-suite/rule-test-support/common/parsed-source.type.ts';
import { parseSource } from '@lint-suite/rule-test-support/utils/parsed-source.spec.util.ts';
import { TSESTree } from '@typescript-eslint/utils';
import { test } from 'vitest';

import { losesComment, wrappingRange } from './wrapped-expression.util.ts';

const expressionOf = ({ ast }: ParsedSource): TSESTree.Expression => {
  const [statement] = ast.body;

  assert.ok(statement?.type === TSESTree.AST_NODE_TYPES.ExpressionStatement, 'code must be one expression');

  return statement.expression;
};

const wrappedText = (code: string): string => {
  const source = parseSource(code);
  const expression = expressionOf(source);
  const [start, end] = wrappingRange(expression, source.sourceCode);

  return code.slice(start, end);
};

const isCommentLost = (code: string): boolean => {
  const source = parseSource(code);
  const expression = expressionOf(source);
  const range = wrappingRange(expression, source.sourceCode);

  return losesComment(expression, range, source.sourceCode);
};

test('takes only the expression when nothing wraps it', () => {
  assert.equal(wrappedText('a || b;'), 'a || b');
});

test('takes every pair of parentheses', () => {
  assert.equal(wrappedText('((a || b));'), '((a || b))');
});

test('loses a comment between the expression and a parenthesis', () => {
  assert.equal(isCommentLost('( /* why */ a);'), true);
  assert.equal(isCommentLost('((a) /* why */);'), true);
});

test('keeps a comment inside the expression or outside the parentheses', () => {
  assert.equal(isCommentLost('(a || /* why */ b);'), false);
  assert.equal(isCommentLost('/* why */ (a); // why'), false);
});
