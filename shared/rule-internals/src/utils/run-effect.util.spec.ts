import assert from 'node:assert/strict';

import { test } from 'vitest';

import { markedNode } from '../test/utils/marked-node.spec.util.ts';
import { hasRunEffect } from './run-effect.util.ts';

const isEffect = (marked: string): boolean => {
  const { node, sourceCode } = markedNode(marked);

  return hasRunEffect(node, sourceCode.visitorKeys);
};

test.each([
  '(«load() || b»);',
  '(«new Order() || b»);',
  'async () => { («await a || b»); };',
  'function* f() { («(yield a) || b»); }',
  '(«import("a") || b»);',
  '(«tag`a` || b»);',
  '(«(a = b) || c»);',
  '(«a++ || b»);',
  '(«--a || b»);',
  '(«delete this.a || b»);',
  '(«a.b || c»);',
  '(«this.a.b || c»);',
  '(«[{ a: load() }]»);',
  '(«[...b, 1]»);',
  '(«"x" in b || a»);',
  '(«v instanceof B || a»);'
])('finds the effect in %s', (marked) => {
  assert.equal(isEffect(marked), true);
});

test.each([
  '(«a || b»);',
  '(«a?.b || this.c»);',
  '(«!a || typeof b»);',
  '(«{ a: [b, , 1] }»);',
  '(«{ ...b }»);',
  '(«a === b»);',
  '(«`${a}`»);'
])('finds no effect in %s', (marked) => {
  assert.equal(isEffect(marked), false);
});
