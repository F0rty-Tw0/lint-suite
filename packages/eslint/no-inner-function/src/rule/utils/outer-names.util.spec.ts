import assert from 'node:assert/strict';

import type { TSESLint } from '@typescript-eslint/utils';
import { describe, expect, it } from 'vitest';

import type { OuterNames } from '../common/no-inner-function.type.ts';
import { functionNamed, inspectCode, variableOfRun } from '../test/utils/inspected-code.spec.util.ts';
import { namedFunctionOf } from './named-function.util.ts';
import { isArgumentsObject, isLocalFunctionOrClass, isReassigned, outerNamesOf } from './outer-names.util.ts';

const namesOf = (variables: TSESLint.Scope.Variable[]): string[] => variables.map(({ name }) => name);

/** The outer names of the function `inner` in the code. */
const outerNamesOfInner = (code: string): Record<keyof OuterNames, string[]> => {
  const inspected = inspectCode(code);
  const { sourceCode } = inspected;
  const node = functionNamed(inspected, 'inner');
  const named = namedFunctionOf(node);
  const [self] = sourceCode.getDeclaredVariables(node.parent);

  assert.ok(named);
  assert.ok(self);

  const { names, typed, values } = outerNamesOf(named, sourceCode, self);
  const outerNames = { names: namesOf(names), typed: namesOf(typed), values: namesOf(values) };

  return outerNames;
};

describe('FEATURE: names from around a function', () => {
  describe('GIVEN an inner function that uses values, types and names of the module', () => {
    const code = `const TAX = 2;
const run = <T>(rate: number, limit: number): void => {
  const inner = (item: T): number => Math.min(limit, rate, limit) * TAX + inner(item);
};`;

    it('WHEN its outer names are read THEN values and types of the function come in the order of first use', () => {
      const outer = outerNamesOfInner(code);

      expect(outer).toStrictEqual({ names: ['T', 'limit', 'rate'], typed: [], values: ['limit', 'rate'] });
    });
  });

  describe('GIVEN an inner function whose variable has a type', () => {
    it('WHEN the type uses outer names THEN they come first', () => {
      const outer = outerNamesOfInner('const run = <T>(rate: number) => { const inner: (v: T) => number = (v) => rate; };');

      expect(outer).toStrictEqual({ names: ['T', 'rate'], typed: [], values: ['rate'] });
    });
  });

  describe('GIVEN an inner function that uses a value in a type', () => {
    it.each([
      ['the code uses it too', '(n: typeof rate) => n * rate', { names: ['rate'], typed: [], values: ['rate'] }],
      ['nothing else uses it', '(n: typeof rate) => n', { names: ['rate'], typed: ['rate'], values: [] }],
      ['a local type needs it', '(n: Rate) => n * rate', { names: ['Rate', 'rate'], typed: ['rate'], values: ['rate'] }]
    ])('WHEN %s THEN an argument can replace it or not', (_title, inner, expected) => {
      const outer = outerNamesOfInner(`const run = (rate: number) => { type Rate = typeof rate; const inner = ${inner}; };`);

      expect(outer).toStrictEqual(expected);
    });
  });

  describe('GIVEN a variable of a function', () => {
    it.each([
      ['has one value', 'const run = () => { const x = 1; };', false],
      ['is a parameter with a default value', 'const run = (x = 1) => {};', false],
      ['shares its name with a type', 'const run = () => { const x = 1; type x = string; };', false],
      ['gets another value', 'const run = () => { let x = 1; x = 2; };', true],
      ['gets its first value later', 'const run = () => { let x; x = 2; };', true],
      ['is declared twice', 'const run = (x) => { var x = 2; };', true]
    ])('WHEN it %s THEN a later value is found or not', (_title, code, expected) => {
      const variable = variableOfRun(code, 'x');

      const isChanged = isReassigned(variable);

      expect(isChanged).toBe(expected);
    });

    it.each([
      ['a value', 'const run = () => { const x = load(); };', false],
      ['a parameter', 'const run = (x) => {};', false],
      ['a destructured value', 'const run = () => { const { x } = () => 1; };', false],
      ['a function', 'const run = () => { const x = () => 1; };', true],
      ['a declared function', 'const run = () => { function x() {} };', true],
      ['a class', 'const run = () => { class x {} };', true],
      ['an enum', 'const run = () => { enum x { A } };', true]
    ])('WHEN it holds %s THEN a local function or class is found or not', (_title, code, expected) => {
      const inspected = inspectCode(code);
      const run = functionNamed(inspected, 'run');
      const variable = inspected.sourceCode.getScope(run).set.get('x');

      assert.ok(variable);

      const isLocal = isLocalFunctionOrClass(variable, run);

      expect(isLocal).toBe(expected);
    });
  });

  describe('GIVEN a name arguments', () => {
    it('WHEN the function provides it THEN it is the arguments object', () => {
      const variable = variableOfRun('function run() {}', 'arguments');

      const isProvided = isArgumentsObject(variable);

      expect(isProvided).toBe(true);
    });

    it('WHEN it is a variable THEN it is not the arguments object', () => {
      const variable = variableOfRun('const run = () => { const list = 1; };', 'list');

      const isProvided = isArgumentsObject(variable);

      expect(isProvided).toBe(false);
    });
  });
});
