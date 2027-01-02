import { describe, expect, it } from 'vitest';

import { functionNamed, inspectCode } from '../test/utils/inspected-code.spec.util.ts';
import { isFunctionNode, isInsideFunction, namedFunctionOf } from './named-function.util.ts';

describe('FEATURE: named functions', () => {
  describe('GIVEN code with one function', () => {
    it.each([
      ['a declaration', 'function load() {}', ['load']],
      ['an arrow in a variable', 'const load = () => 1;', ['load']],
      ['a function expression in a variable', 'const load = function read() {};', ['load']],
      ['a default export without a name', 'export default function () {}', []],
      ['a destructured variable', 'const { load } = () => 1;', []],
      ['a function in a call', 'const load = memo(() => 1);', []],
      ['a default value in a destructured variable', 'const { load = () => 1 } = api;', []],
      ['a returned class method', 'const api = class { load() {} };', []]
    ])('WHEN it is %s THEN the name of the holder is its name', (_title, code, expected) => {
      const { nodes } = inspectCode(code);
      const functions = nodes.filter(isFunctionNode);

      const names = functions.flatMap((node) => namedFunctionOf(node)?.id.name ?? []);

      expect(names).toStrictEqual(expected);
    });
  });

  describe('GIVEN a function named inner', () => {
    it.each([
      ['at module level', 'const inner = () => 1;', false],
      ['in a block at module level', '{ const inner = () => 1; }', false],
      ['in a static block', 'class Cart { static { const inner = () => 1; } }', false],
      ['in a function', 'function run() { const inner = () => 1; }', true],
      ['in a block of a function', 'const run = () => { if (ready) { const inner = () => 1; } };', true],
      ['in a method', 'class Cart { total() { const inner = () => 1; } }', true]
    ])('WHEN it stands %s THEN its place is known', (_title, code, expected) => {
      const inner = functionNamed(inspectCode(code), 'inner');

      const isInside = isInsideFunction(inner);

      expect(isInside).toBe(expected);
    });
  });
});
