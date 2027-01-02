import assert from 'node:assert/strict';

import { describe, expect, it } from 'vitest';

import { parseClass } from '../test/utils/parsed-class.spec.util.ts';
import { classMembersOf } from './class-members.util.ts';
import { isFunction, returnedValues } from './returned-values.util.ts';

const returnedTexts = (member: string): string[] => {
  const { node, sourceCode } = parseClass(`class Room { ${member} }`);
  const value = classMembersOf(node)[0]?.value;

  assert.ok(value && isFunction(value));

  const values = returnedValues(value, sourceCode.visitorKeys);

  return values.map((returned) => sourceCode.getText(returned));
};

describe('FEATURE: returned values', () => {
  describe('GIVEN a function of a class', () => {
    it.each([
      ['count() { return this.first; }', ['this.first']],
      ['count() { if (isOpen) { return this.first; } else return this.second; }', ['this.first', 'this.second']],
      ['count() { try { return this.first; } catch { return this.second; } }', ['this.first', 'this.second']],
      ['count() { switch (kind) { case 1: return this.first; } }', ['this.first']],
      ['count() { for (const room of rooms) return this.first; }', ['this.first']],
      ['count = () => this.first;', ['this.first']],
      ['count() {}', []],
      ['count() { return; }', []],
      ['count(): number;', []],
      ['count() { const read = () => { return this.first; }; }', []],
      ['count() { function read() { return this.first; } }', []]
    ])('WHEN it is %s THEN its own values are %s', (member, expected) => {
      const texts = returnedTexts(member);

      expect(texts).toStrictEqual(expected);
    });
  });
});
