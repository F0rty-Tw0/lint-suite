import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { sliceFoldersIn, slicePlaceIn } from './slice-folders.ts';
import { STALE_AFTER_MS } from './timed-cache.ts';

describe('FEATURE: slice folders', () => {
  let container = '';

  beforeEach(() => {
    vi.useFakeTimers();
    container = mkdtempSync(join(tmpdir(), 'lint-suite-slices-'));
    mkdirSync(join(container, 'orders/feature'), { recursive: true });
    mkdirSync(join(container, 'formats/dates'), { recursive: true });
    writeFileSync(join(container, 'main.ts'), '');
  });

  afterEach(() => {
    vi.useRealTimers();
    rmSync(container, { force: true, recursive: true });
  });

  describe('GIVEN a folder on the disk', () => {
    it('WHEN it is read THEN only a folder with a layer folder is a slice', () => {
      const { slices } = sliceFoldersIn(container);

      expect([...slices]).toStrictEqual(['orders']);
    });

    it('WHEN it is read THEN its files are listed without their extension', () => {
      const { modules } = sliceFoldersIn(container);

      expect([...modules]).toStrictEqual(['main']);
    });
  });

  describe('GIVEN a folder that was read before', () => {
    beforeEach(() => {
      sliceFoldersIn(container);
      mkdirSync(join(container, 'users/ui'), { recursive: true });
    });

    it('WHEN it is read again soon THEN the first answer is used', () => {
      const { slices } = sliceFoldersIn(container);

      expect(slices.has('users')).toBe(false);
    });

    it('WHEN it is read again later THEN a new slice is found', () => {
      vi.advanceTimersByTime(STALE_AFTER_MS + 1);

      const { slices } = sliceFoldersIn(container);

      expect(slices.has('users')).toBe(true);
    });
  });

  describe('GIVEN a folder that does not exist', () => {
    it('WHEN it is read THEN it has no slices', () => {
      const { slices } = sliceFoldersIn(join(container, 'missing'));

      expect(slices.size).toBe(0);
    });
  });

  describe('GIVEN a file below a source folder', () => {
    const fileIn = (path: string): string => join(container, 'src', path);

    beforeEach(() => {
      mkdirSync(join(container, 'src/orders/feature'), { recursive: true });
      mkdirSync(join(container, 'src/formats'), { recursive: true });
    });

    it('WHEN its slice stands alone THEN it has no place', () => {
      const place = slicePlaceIn(fileIn('orders/feature/list.ts'));

      expect(place).toBeUndefined();
    });

    it('WHEN another slice stands beside its slice THEN it has a place', () => {
      mkdirSync(join(container, 'src/users/ui'), { recursive: true });

      const place = slicePlaceIn(fileIn('orders/feature/list.ts'));

      expect(place).toMatchObject({ name: 'orders', rest: 'feature/list.ts' });
    });

    it.each(['formats/date.ts', 'main.ts'])('WHEN it is %s, in no slice, THEN it has no place', (path) => {
      mkdirSync(join(container, 'src/users/ui'), { recursive: true });

      const place = slicePlaceIn(fileIn(path));

      expect(place).toBeUndefined();
    });
  });
});
