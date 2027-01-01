import assert from 'node:assert/strict';

import { describe, it } from 'vitest';

import { isRecord, recordEntries } from './record.util.ts';

describe('FEATURE: records in parsed JSON', (): void => {
  describe('GIVEN a value that is no object', (): void => {
    it.each([[null], [undefined], ['x'], [1], [[]]])('WHEN it is %j THEN it is no record and has no entries', (value): void => {
      assert.equal(isRecord(value), false);
      assert.deepEqual(recordEntries(value), []);
    });
  });

  describe('GIVEN an object', (): void => {
    it('WHEN it is empty THEN it is a record', (): void => {
      assert.equal(isRecord({}), true);
    });

    it('WHEN its entries are read THEN only those that hold an object are kept', (): void => {
      const build = { executor: 'x' };
      const entries = recordEntries({ build, name: 'x', none: null, tags: [] });

      assert.deepEqual(entries, [['build', build]]);
    });
  });
});
