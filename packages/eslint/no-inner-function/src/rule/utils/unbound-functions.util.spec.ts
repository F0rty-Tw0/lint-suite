import assert from 'node:assert/strict';

import { TSESTree } from '@typescript-eslint/utils';
import { describe, expect, it } from 'vitest';

import { inspectCode } from '../test/utils/inspected-code.spec.util.ts';
import { namedFunctionOf } from './named-function.util.ts';
import { bindsThis, declaresPrivateName, unboundFunctions } from './unbound-functions.util.ts';

/** The names of the functions that take the last `this` of the code from outside. */
const thisUsers = (code: string): (string | undefined)[] => {
  const { nodes } = inspectCode(code);
  const last = nodes.findLast(
    ({ type }) => type === TSESTree.AST_NODE_TYPES.ThisExpression || type === TSESTree.AST_NODE_TYPES.TSThisType
  );

  assert.ok(last);

  const users = unboundFunctions(last, bindsThis);

  return users.map((user) => namedFunctionOf(user)?.id.name);
};

describe('FEATURE: functions that take a meaning from outside', () => {
  describe('GIVEN an arrow function in an arrow function', () => {
    it('WHEN the inner one uses this THEN both take it from outside', () => {
      const users = thisUsers('const outer = () => { const inner = () => this; };');

      expect(users).toStrictEqual(['inner', 'outer']);
    });
  });

  describe('GIVEN an arrow function that holds an owner of this', () => {
    it.each([
      ['a declaration', 'const inner = () => { function read() { return this; } };'],
      ['a field of a class', 'const inner = () => class { own = this; };'],
      ['an accessor field of a class', 'const inner = () => class { accessor own = this; };'],
      ['a static block', 'const inner = () => class { static { use(this); } };'],
      ['the type of a field', 'const inner = () => class { own?: this; };'],
      ['the type of an abstract field', 'const inner = () => { abstract class Box { abstract own: this; } };'],
      ['an abstract method', 'const inner = () => { abstract class Box { abstract own(): this; } };'],
      ['an interface', 'const inner = () => { interface Row { self: this } };']
    ])('WHEN this stands in %s THEN no function takes it from outside', (_title, code) => {
      const users = thisUsers(code);

      expect(users).toStrictEqual([]);
    });

    it.each([
      ['the key of a field', 'const inner = () => class { [this.key] = 1; };'],
      ['a decorator of a field', 'const inner = () => class { @mark(this) own = 1; };'],
      ['the heritage of a class', 'const inner = () => class extends this.Base {};'],
      ['the type of its variable', 'const inner: (own: this) => void = () => {};']
    ])('WHEN this stands in %s THEN the arrow function takes it from outside', (_title, code) => {
      const users = thisUsers(code);

      expect(users).toStrictEqual(['inner']);
    });
  });

  describe('GIVEN a class with a private field', () => {
    it.each([
      ['#rate', 'rate', true],
      ['a name that it does not declare', 'total', false]
    ])('WHEN its body is asked for %s THEN the answer is right', (_title, name, expected) => {
      const { nodes } = inspectCode('class Cart { static {} total = 1; #rate = 1; }');
      const body = nodes.find(({ type }) => type === TSESTree.AST_NODE_TYPES.ClassBody);

      assert.ok(body);

      const isDeclared = declaresPrivateName(body, name);

      expect(isDeclared).toBe(expected);
    });
  });
});
