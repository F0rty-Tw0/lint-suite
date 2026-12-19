import { describe, expect, it } from 'vitest';

import { failingCompounds } from './selector-compounds.util.ts';

const isTableClass = (name: string): boolean => name === 'table';

describe('FEATURE: selector compounds', () => {
  describe('GIVEN a percent sign that is not a placeholder', () => {
    it.each([
      ['.w-50\\%', ['.w-50\\%']],
      [".card[title='50%']", [".card[title='50%']"]]
    ])('WHEN the selector is %s THEN it fails', (selector, expected) => {
      const failing = failingCompounds(selector, isTableClass);

      expect(failing).toStrictEqual(expected);
    });
  });

  describe('GIVEN a placeholder', () => {
    it.each(['%base', '.card%base'])(
      'WHEN the selector is %s THEN nothing fails',
      (selector) => {
        const failing = failingCompounds(selector, isTableClass);

        expect(failing).toStrictEqual([]);
      }
    );
  });

  describe('GIVEN a comment inside a compound', () => {
    it.each([
      ['.card/* x */.table', ['.card.table']],
      ['.table/* .card */:hover', []],
      ['/* x */.table', []]
    ])(
      'WHEN the selector is %s THEN the comment is left out',
      (selector, expected) => {
        const failing = failingCompounds(selector, isTableClass);

        expect(failing).toStrictEqual(expected);
      }
    );
  });

  describe('GIVEN a selector that cannot be parsed', () => {
    it('WHEN it is read THEN nothing fails', () => {
      const failing = failingCompounds('.card[]', isTableClass);

      expect(failing).toStrictEqual([]);
    });
  });
});
