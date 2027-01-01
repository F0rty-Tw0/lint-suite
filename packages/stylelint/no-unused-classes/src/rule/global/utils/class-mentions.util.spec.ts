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

    it('WHEN it also holds a character beyond Latin-1 THEN it is read to its end', (): void => {
      const isMentioned = mentionedClasses([`ж ${'a'.repeat(20_000_000)} button`]);

      assert.equal(isMentioned('button'), true);
    });
  });

  describe('GIVEN a name with a colon and very many dashes', (): void => {
    it('WHEN it is looked up THEN its length is no problem', (): void => {
      const name = `a:${'-b'.repeat(60_000)}`;
      const isMentioned = mentionedClasses([`'${name}-c'`, `'a:-b' + rest`]);

      assert.equal(isMentioned(name), false);
    });
  });

  describe('GIVEN a name longer than the words that are kept', (): void => {
    it('WHEN a text holds it THEN it is mentioned', (): void => {
      const name = 'a'.repeat(1500);
      const isMentioned = mentionedClasses([`'${name}'`]);

      assert.equal(isMentioned(name), true);
    });
  });

  describe('GIVEN a name and a text that repeat the same characters', (): void => {
    it.for([
      { name: `a:${'-b'.repeat(60_000)}`, text: 'a:- '.repeat(250_000) },
      { name: `${'-:'.repeat(8000)}z`, text: '-:'.repeat(400_000) }
    ])('WHEN it is looked up THEN the time does not grow with both lengths', ({ name, text }): void => {
      const isMentioned = mentionedClasses([text]);
      const start = performance.now();

      // The second search gives up, and then the name counts as mentioned.
      assert.equal(isMentioned(name), name.endsWith('z'));
      assert.ok(performance.now() - start < 2000);
    });
  });

  describe('GIVEN a name with a colon that many rules hold', (): void => {
    it('WHEN it is looked up again THEN the texts are not searched again', (): void => {
      const isMentioned = mentionedClasses(['s m '.repeat(5_000_000)]);
      const start = performance.now();

      for (let count = 0; count < 2000; count += 1) assert.equal(isMentioned('sm:flex'), false);

      assert.ok(performance.now() - start < 2000);
    });
  });

  describe('GIVEN a name with a colon that stands in a text more than once', (): void => {
    it.for([`xsm:flex sm:flex`, `sm:flex-row sm:flex`, `𝒳sm:flex sm:flex`])(
      'WHEN only the second one in %s is whole THEN it is mentioned',
      (text): void => {
        const isMentioned = mentionedClasses([text]);

        assert.equal(isMentioned('sm:flex'), true);
      }
    );

    it('WHEN only another name shares a start with it THEN it is not mentioned', (): void => {
      const isMentioned = mentionedClasses([`'a:b-x-'`]);

      assert.equal(isMentioned('a:b-c-d'), false);
    });

    it('WHEN the letter beside it takes two code units THEN it is a part of a longer word', (): void => {
      const isMentioned = mentionedClasses(['𝒳sm:flex sm:flex𝒳']);

      assert.equal(isMentioned('sm:flex'), false);
    });
  });
});
