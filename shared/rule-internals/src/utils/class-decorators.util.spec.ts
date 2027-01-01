import { describe, expect, it } from 'vitest';

import { classDecorators } from './class-decorators.util.ts';

describe('FEATURE: decorators of a class', () => {
  describe('GIVEN a class from a parser that knows no decorators', () => {
    it('WHEN they are read THEN there are none', () => {
      const decorators = classDecorators({});

      expect(decorators).toStrictEqual([]);
    });
  });
});
