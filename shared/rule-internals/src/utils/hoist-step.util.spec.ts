import assert from 'node:assert/strict';

import { test } from 'vitest';

import type { HoistStep } from '../common/hoist.type.ts';
import { markedNode } from '../test/utils/marked-node.spec.util.ts';
import { enclosingStatement } from './enclosing-statement.util.ts';
import { isClosedStep, isSkippableStep, stepsTo } from './hoist-step.util.ts';

const stepsOf = (marked: string): HoistStep[] => {
  const { node } = markedNode(marked);
  const statement = enclosingStatement(node);

  return stepsTo(statement, node);
};

const isClosed = (marked: string): boolean => stepsOf(marked).some(isClosedStep);
const isSkippable = (marked: string): boolean => stepsOf(marked).some(isSkippableStep);

test('lists every step up to the statement and not further', () => {
  const steps = stepsOf('{ run(«a»); }');
  const types = steps.map(({ parent }) => parent.type);

  assert.deepEqual(types, ['CallExpression', 'ExpressionStatement']);
});

test.each([
  'run(() => «a»);',
  'function f(x = «a») {}',
  'function f(...[x = «a»]) {}',
  'class A { m(@dec(«a») x) {} }',
  'const { x = «a» } = y;',
  'const { x, [«a»]: z } = y;',
  '({ x, y: «a».b } = z);',
  '[x, «a».b] = z;',
  'try {} catch ({ x = «a» }) {}',
  'try {} catch ({ [«a»]: x }) {}',
  'class A { x = «a»; }',
  'class A { static x = «a»; }',
  'class A { accessor x = «a»; }',
  'enum E { A = «a» }',
  'while («a») {}',
  'do {} while («a»);',
  'for (let x = «a»; ; ) {}',
  'for (; «a»; ) {}',
  'for (; ; «a») {}',
  'for («a.b» of xs) {}',
  'for (const x of xs) run(«a»);',
  'if (x) {} else if («a») {}',
  'if (x) run(«a»);',
  'if (x) {} else run(«a»);',
  'const x = 1, y = «a»;',
  'with (x) run(«a»);'
])('cannot move code out of %s', (marked) => {
  assert.equal(isClosed(marked), true);
});

test.each([
  'run(«a»);',
  'if («a») {}',
  'switch («a») {}',
  'with («a») {}',
  'for (const x of «a») {}',
  'for (const x in «a») {}',
  'const x = «a», y = 1;',
  'class A extends «a» {}',
  'class A { [«a»] = 1; }',
  'const f = () => { run(«a»); };',
  'outer: for (const x of «a») {}'
])('can move code out of %s', (marked) => {
  assert.equal(isClosed(marked), false);
});

test.each([
  'x && «a»;',
  'x || «a»;',
  'x ?? «a»;',
  'x &&= «a»;',
  'x ||= «a»;',
  'x ??= «a»;',
  'x ? «a» : 1;',
  'x ? 1 : «a»;',
  'x?.(«a»);',
  'x?.[«a»];',
  'x?.y(«a»);',
  'x?.y[«a»];',
  'x?.y!.z(«a»);',
  'switch (x) { case «a»: }'
])('can skip the code in %s', (marked) => {
  assert.equal(isSkippable(marked), true);
});

test.each([
  '«a» && x;',
  '«a» ? 1 : 2;',
  'x = «a»;',
  'x += «a»;',
  '«a»?.b;',
  '«a»?.();',
  'x(«a»)?.y;',
  '(x?.y)(«a»);',
  'x[«a»];',
  'x(«a»);'
])('always runs the code in %s', (marked) => {
  assert.equal(isSkippable(marked), false);
});
