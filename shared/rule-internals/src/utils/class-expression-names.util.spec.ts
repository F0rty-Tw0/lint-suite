import {
  Binary,
  Lexer,
  ParseLocation,
  ParseSourceFile,
  ParseSourceSpan,
  Parser
} from '@angular/compiler';
import type { AST } from '@angular/compiler';

import assert from 'node:assert/strict';

import { test } from 'vitest';

import { classNamesOf, classOperands } from './class-expression-names.util.ts';

const parser = new Parser(new Lexer());

const astOf = (source: string): AST => {
  const file = new ParseSourceFile(source, 'class-expression');
  const start = new ParseLocation(file, 0, 0, 0);
  const span = new ParseSourceSpan(start, start.moveBy(source.length));
  const interpolation = parser.parseInterpolation(source, span, 0, null);
  const parsed = interpolation ?? parser.parseBinding(source, span, 0);

  assert.deepEqual(parsed.errors, []);

  return parsed.ast;
};

const binaryOf = (source: string): Binary => {
  const ast = astOf(source);

  assert.ok(ast instanceof Binary);

  return ast;
};

test('takes only the right operand of &&', () => {
  const ast = binaryOf("'a' && 'b'");

  assert.deepEqual(classOperands(ast), [ast.right]);
});

test.each(["'a' || 'b'", "'a' ?? 'b'"])(
  'takes both operands of %s',
  (source) => {
    const ast = binaryOf(source);

    assert.deepEqual(classOperands(ast), [ast.left, ast.right]);
  }
);

test('takes no operand of a concatenation', () => {
  const ast = binaryOf("'a' + 'b'");

  assert.deepEqual(classOperands(ast), []);
});

test.each([
  ['a string', "'a  b'", ['a', 'b']],
  ['a number', '1', []],
  ['an object literal', "{ ...rest, 'a b': x, c: y }", ['a', 'b', 'c']],
  ['an interpolation', 'a {{ x }} b', ['a', 'b']],
  ['an array literal', "['a', 'b c']", ['a', 'b', 'c']],
  ['a conditional', "x ? 'a' : 'b'", ['a', 'b']],
  ['parentheses', "('a')", ['a']],
  ['&&', "'a' && 'b'", ['b']],
  ['||', "'a' || 'b'", ['a', 'b']],
  ['??', "'a' ?? 'b'", ['a', 'b']],
  ['a concatenation', "'a' + 'b'", []],
  ['a call', "classes('a')", []]
])('reads the names of %s', (_kind, source, names) => {
  assert.deepEqual(classNamesOf(astOf(source)), names);
});

test('keeps repeated names', () => {
  assert.deepEqual(classNamesOf(astOf("['a', 'a b']")), ['a', 'a', 'b']);
});
