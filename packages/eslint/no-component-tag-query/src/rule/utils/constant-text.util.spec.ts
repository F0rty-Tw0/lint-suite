import { describe, expect, it } from 'vitest';

import { argumentTexts } from '../test/utils/argument-text.spec.util.ts';

describe('FEATURE: text of a constant', () => {
  describe('GIVEN an argument that holds its text', () => {
    it.each([
      ["read('a');", ['a']],
      ['read(`a`);', ['a']],
      ["read('a' satisfies string);", ['a']],
      ['read(`a${b}`);', []],
      ['read(1);', []],
      ["read('a' + 'b');", []]
    ])('WHEN the code is %s THEN the text is %j', (code, expected) => {
      const texts = argumentTexts(code);

      expect(texts).toStrictEqual(expected);
    });
  });

  describe('GIVEN an argument that names a constant', () => {
    it.each([
      ["const a = 'a'; read(a);", ['a']],
      ["read(a); const a = 'a';", ['a']],
      ["const a = 'a' as const; const b = a; read(b);", ['a']],
      ["const a = 'a'; { const a = 'b'; read(a); }", ['b']],
      ["const a = 'a'; const find = (a: string): void => read(a);", []],
      ['const a = b; const b = a; read(a);', []],
      ["let a = 'a'; read(a);", []],
      ["const { a } = 'a'; read(a);", []],
      ['for (const a of all) read(a);', []],
      ["import { a } from 'a'; read(a);", []],
      ['read(a);', []]
    ])('WHEN the code is %s THEN the text is %j', (code, expected) => {
      const texts = argumentTexts(code);

      expect(texts).toStrictEqual(expected);
    });
  });
});
