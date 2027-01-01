import { describe, expect, it } from 'vitest';

import { quotedList } from './quoted-list.util.ts';

describe('FEATURE: list of quoted names', () => {
  describe('GIVEN a list of names and a last word', () => {
    it.each([
      [[], ''],
      [['a'], "'a'"],
      [['a', 'b'], "'a' or 'b'"],
      [['a', 'b', 'c'], "'a', 'b' or 'c'"]
    ])('WHEN the list is %j THEN the text is %s', (items, expected) => {
      const text = quotedList(items, 'or');

      expect(text).toBe(expected);
    });
  });
});
