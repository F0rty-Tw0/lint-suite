import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { isBelowFeature } from './feature-project.util.ts';

const ROOT = join('/', 'feature', 'workspace');

describe('FEATURE: isBelowFeature', () => {
  describe('GIVEN a project folder', () => {
    it.each(['libs/feature/orders', 'libs/orders/feature', 'libs/orders/feature-list'])(
      'WHEN it is %s THEN it is below feature',
      (path) => {
        const isBelow = isBelowFeature(ROOT, join(ROOT, path));

        expect(isBelow).toBe(true);
      }
    );

    it.each(['', 'libs/orders', 'libs/features'])('WHEN it is "%s" THEN it is not below feature', (path) => {
      const isBelow = isBelowFeature(ROOT, join(ROOT, path));

      expect(isBelow).toBe(false);
    });
  });
});
