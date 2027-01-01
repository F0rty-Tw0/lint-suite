import assert from 'node:assert/strict';

import { test } from 'vitest';

import { constHoister, constantNames } from './constant-names.ts';
import { markedNode } from './test/utils/marked-node.spec.util.ts';

const isFree = (marked: string): boolean => {
  const { node, sourceCode } = markedNode(marked);

  return constantNames(sourceCode).isFree('value', node);
};

/** Whether the name is free at `other()` after the marked node got it. */
const isFreeAfterGiven = (marked: string): boolean => {
  const { node, sourceCode } = markedNode(marked);
  const index = sourceCode.text.indexOf('other');
  const other = sourceCode.getNodeByRangeIndex(index);

  assert.ok(other, 'the code must hold other()');

  const names = constantNames(sourceCode);

  names.give('value', node);

  return names.isFree('value', other);
};

test.each([
  'const value = 1; run(«a»);',
  'run(«a»); const value = 1;',
  'const value = 1; { run(«a»); }',
  'function f(value) { run(«a»); }',
  'run((value) => «a»);',
  'import { value } from "a"; run(«a»);',
  '{ run(«a»); { var value; } }',
  'switch (x) { case 1: run(«a»); break; case 2: const value = 1; }',
  'run(«a», value);',
  '/* global value */ run(«a», value);'
])('is not free in %s', (marked) => {
  assert.equal(isFree(marked), false);
});

test.each([
  'run(«a»);',
  '/* global value */ run(«a»);',
  'run(«a», b.value);',
  '{ const value = 1; } run(«a»);',
  'const f = (value) => value; run(«a»);'
])('is free in %s', (marked) => {
  assert.equal(isFree(marked), true);
});

test.each([
  'run(«a»); other();',
  'class A { static { run(«a»); other(); } }',
  'namespace N { run(«a»); other(); }',
  'switch (x) { case 1: run(«a»); case 2: other(); }'
])('gives a name once in %s', (marked) => {
  assert.equal(isFreeAfterGiven(marked), false);
});

test.each(['{ run(«a»); } other();', 'switch (x) { case 1: run(«a»); } other();'])(
  'gives a name again outside of the scope in %s',
  (marked) => {
    assert.equal(isFreeAfterGiven(marked), true);
  }
);

test('hoists with a name once per scope', () => {
  const { node, sourceCode } = markedNode('run(«a»);');
  const hoist = constHoister(sourceCode);

  assert.ok(hoist({ node, name: 'value' }));
  assert.equal(hoist({ node, name: 'value' }), null);
});

test('keeps the name free after a constant without a safe place', () => {
  const unsafe = 'run(() => a);';
  const { node, sourceCode } = markedNode(`${unsafe} run(«b»);`);
  const index = unsafe.indexOf('a)');
  const unsafeNode = sourceCode.getNodeByRangeIndex(index);

  assert.ok(unsafeNode);

  const hoist = constHoister(sourceCode);

  assert.equal(hoist({ node: unsafeNode, name: 'value' }), null);
  assert.ok(hoist({ node, name: 'value' }));
});
