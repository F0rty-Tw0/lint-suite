import { describe, expect, it } from 'vitest';

import { isReservedWord } from './reserved-word.util.ts';

describe('FEATURE: words that cannot name a constant', () => {
  describe('GIVEN a reserved word', () => {
    it.each(['default', 'import', 'in', 'yield'])('WHEN %s is checked THEN it is reserved', (word) => {
      const isReserved = isReservedWord(word);

      expect(isReserved).toBe(true);
    });
  });

  describe('GIVEN a name that is not reserved', () => {
    it.each(['status', 'defaultValue', 'Class'])('WHEN %s is checked THEN it is free', (name) => {
      const isReserved = isReservedWord(name);

      expect(isReserved).toBe(false);
    });
  });
});
