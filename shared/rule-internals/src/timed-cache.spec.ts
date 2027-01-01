import assert from 'node:assert/strict';

import { afterEach, beforeEach, describe, it, vi } from 'vitest';

import { STALE_AFTER_MS, timedCache } from './timed-cache.ts';

describe('FEATURE: cache that reads again after a while', (): void => {
  beforeEach((): void => {
    vi.useFakeTimers();
  });

  afterEach((): void => {
    vi.useRealTimers();
  });

  describe('GIVEN a key that was read before', (): void => {
    it('WHEN it is asked for until the time is over THEN it is not read again', (): void => {
      const read = vi.fn((key: string): string[] => [key]);
      const lookup = timedCache(read);
      const first = lookup('a');

      vi.advanceTimersByTime(STALE_AFTER_MS);

      assert.equal(lookup('a'), first);
      assert.equal(read.mock.calls.length, 1);
    });

    it('WHEN the time is over THEN it is read again', (): void => {
      const read = vi.fn((key: string): string[] => [key]);
      const lookup = timedCache(read);
      const first = lookup('a');

      vi.advanceTimersByTime(STALE_AFTER_MS + 1);

      assert.notEqual(lookup('a'), first);
      assert.equal(read.mock.calls.length, 2);
    });

    it('WHEN the reading itself took time THEN the time counts from its start', (): void => {
      const read = vi.fn((key: string): string => {
        vi.advanceTimersByTime(STALE_AFTER_MS);

        return key;
      });
      const lookup = timedCache(read);

      lookup('a');
      vi.advanceTimersByTime(1);
      lookup('a');

      assert.equal(read.mock.calls.length, 2);
    });

    it('WHEN the answer was undefined THEN it is kept as an answer', (): void => {
      const read = vi.fn((): undefined => undefined);
      const lookup = timedCache(read);

      lookup('a');
      lookup('a');

      assert.equal(read.mock.calls.length, 1);
    });
  });

  describe('GIVEN two keys', (): void => {
    it('WHEN both are asked for THEN each has its own answer', (): void => {
      const lookup = timedCache((key: string): string => key.toUpperCase());

      assert.deepEqual([lookup('a'), lookup('b'), lookup('a')], ['A', 'B', 'A']);
    });
  });

  describe('GIVEN a key whose reading throws', (): void => {
    it('WHEN it is asked for again THEN it is read again', (): void => {
      const read = vi.fn((key: string): string => key);
      const lookup = timedCache(read);

      read.mockImplementationOnce((): never => {
        throw new Error('not readable');
      });

      assert.throws(() => lookup('a'), /not readable/);
      assert.equal(lookup('a'), 'a');
    });
  });
});
