import assert from 'node:assert/strict';

import { describe, it } from 'vitest';

import { mentionedClasses } from './class-mentions.util.ts';

describe('FEATURE: the classes that texts mention', (): void => {
  describe('GIVEN no text', (): void => {
    it.for(['button', 'sm:flex'])('WHEN %s is looked up THEN it is not mentioned', (name): void => {
      const isMentioned = mentionedClasses([]);

      assert.equal(isMentioned(name), false);
    });
  });

  describe('GIVEN several texts', (): void => {
    it.for(['button', 'card--big', 'sm:flex', 'sm:btn--big'])('WHEN only the last one names %s THEN it is mentioned', (name): void => {
      const isMentioned = mentionedClasses(['', 'other', `'button' 'card--' 'sm:flex' 'sm:btn--'`]);

      assert.equal(isMentioned(name), true);
    });
  });

  describe('GIVEN a text with one very long word', (): void => {
    it('WHEN it is read THEN the time does not grow with the square of its length', (): void => {
      const text = 'a'.repeat(100_000);
      const start = performance.now();
      const isMentioned = mentionedClasses([text]);

      assert.equal(isMentioned('button--big'), false);
      assert.ok(performance.now() - start < 2000);
    });
  });
});
