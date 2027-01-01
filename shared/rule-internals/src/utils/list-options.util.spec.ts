import assert from 'node:assert/strict';

import { describe, it } from 'vitest';

import { hasListValues, isPattern } from './list-options.util.ts';

describe('FEATURE: options of a Stylelint rule that hold lists', (): void => {
  describe('GIVEN the value of a pattern', (): void => {
    it('WHEN it compiles THEN it is a pattern', (): void => {
      assert.equal(isPattern('^x-'), true);
    });

    it.each([['('], ['\\-'], [1], [undefined], [['^x-']]])('WHEN it is %j THEN it is no pattern', (value): void => {
      assert.equal(isPattern(value), false);
    });
  });

  describe('GIVEN one option that holds a list', (): void => {
    const check = hasListValues(['patterns']);

    it.each([
      [undefined],
      [null],
      ['x'],
      [{}],
      [{ patterns: [] }],
      [{ patterns: ['x'] }],
      [{ patterns: undefined }],
      [{ severity: 'warning' }]
    ])('WHEN the options are %j THEN they pass', (secondary): void => {
      assert.equal(check(secondary), true);
    });

    it.each([[{ patterns: 'x' }], [{ patterns: null }], [{ patterns: [undefined] }]])(
      'WHEN the options are %j THEN they fail',
      (secondary): void => {
        assert.equal(check(secondary), false);
      }
    );
  });
});
