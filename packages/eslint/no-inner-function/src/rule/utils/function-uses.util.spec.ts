import assert from 'node:assert/strict';

import { describe, expect, it } from 'vitest';

import { variableOfRun, variablesOfRun } from '../test/utils/inspected-code.spec.util.ts';
import { hasOwnProperty, isOnlyCalled, isUsedBefore } from './function-uses.util.ts';

describe('FEATURE: uses of a function', () => {
  describe('GIVEN a function that a variable holds', () => {
    it.each([
      ['is called', 'const run = () => { const x = () => 1; x(); x?.(); };', true],
      ['is called and handed on', 'const run = () => { const x = () => 1; x(); use(x); };', false],
      ['has no use', 'const run = () => { const x = () => 1; };', false]
    ])('WHEN it %s THEN only calls are accepted', (_title, code, expected) => {
      const variable = variableOfRun(code, 'x');

      const isCalled = isOnlyCalled([variable]);

      expect(isCalled).toBe(expected);
    });

    it.each([
      ['a property is written', 'x.calls = 0;', true],
      ['a property is read', 'use(x.calls);', true],
      ['a property is written behind two casts', '(x as unknown as Counted).calls = 0;', true],
      ['a computed property has the name of a call method', 'x[call] = 0;', true],
      ['it is called through a call method', 'x.call(null);', false],
      ['it is the key of a member', 'use(list[x]);', false],
      ['it is called', 'x();', false]
    ])('WHEN %s THEN a property of its own is found or not', (_title, use, expected) => {
      const variable = variableOfRun(`const run = () => { const x = () => 1; ${use} };`, 'x');

      const hasProperty = hasOwnProperty([variable]);

      expect(hasProperty).toBe(expected);
    });
  });

  describe('GIVEN a function that uses a value', () => {
    it.each([
      ['before the value', 'const run = () => { const x = () => id; x(); const id = 1; };', true],
      ['in the declaration of the value', 'const run = () => { const x = () => id; const id = x(); };', true],
      ['after the value', 'const run = () => { const x = () => id; const id = 1; x(); };', false],
      ['in a callback before the value', 'const run = () => { const x = () => id; on(() => x()); const id = 1; };', false],
      ['for a value that is a parameter', 'const run = (id) => { const x = () => id; x(); };', false]
    ])('WHEN it is called %s THEN an early call is found or not', (_title, code, expected) => {
      const [variable, value] = variablesOfRun(code, ['x', 'id']);

      assert.ok(variable);
      assert.ok(value);

      const isEarly = isUsedBefore([variable], value);

      expect(isEarly).toBe(expected);
    });
  });
});
