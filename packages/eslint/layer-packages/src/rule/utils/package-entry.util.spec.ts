import { describe, expect, it } from 'vitest';

import type { FilePlace, PackageEntry } from '../common/layer-packages.type.ts';
import { allowedPlaces, isAllowedIn } from './package-entry.util.ts';

const BY_LAYER: PackageEntry = { names: ['a'], layers: ['feature', 'ui'] };
const IN_NO_LAYER: PackageEntry = { names: ['a'], layers: [] };
const BY_FILE: PackageEntry = { names: ['a'], files: ['**/*.api.ts', 'src/main.ts'] };
const BY_BOTH: PackageEntry = { names: ['a'], layers: ['feature'], files: ['**/*.api.ts'] };

const IN_UI: FilePlace = { path: 'src/ui/card.ts', layer: 'ui' };
const IN_UTILS: FilePlace = { path: 'src/utils/card.ts', layer: 'utils' };
const API_IN_UTILS: FilePlace = { path: 'src/utils/card.api.ts', layer: 'utils' };
const API_IN_FEATURE: FilePlace = { path: 'src/feature/card.api.ts', layer: 'feature' };
const MAIN: FilePlace = { path: 'src/main.ts', layer: null };

describe('FEATURE: entry of a package', () => {
  describe('GIVEN an entry and the place of a file', () => {
    it.each([
      [BY_LAYER, IN_UI, true],
      [BY_LAYER, IN_UTILS, false],
      [BY_LAYER, MAIN, true],
      [IN_NO_LAYER, IN_UI, false],
      [IN_NO_LAYER, MAIN, true],
      [BY_FILE, API_IN_UTILS, true],
      [BY_FILE, MAIN, true],
      [BY_FILE, IN_UI, false],
      [BY_BOTH, API_IN_FEATURE, true],
      [BY_BOTH, API_IN_UTILS, false],
      [BY_BOTH, MAIN, false]
    ])('WHEN the entry is %j and the place is %j THEN it is allowed: %s', (entry, place, expected) => {
      const isAllowed = isAllowedIn(entry, place);

      expect(isAllowed).toBe(expected);
    });
  });

  describe('GIVEN an entry to describe', () => {
    it.each([
      [BY_LAYER, "in 'feature/' or 'ui/'"],
      [IN_NO_LAYER, 'outside the layer folders'],
      [BY_FILE, "in files that match '**/*.api.ts' or 'src/main.ts'"],
      [BY_BOTH, "in 'feature/' and there in files that match '**/*.api.ts'"]
    ])('WHEN the entry is %j THEN the text is %s', (entry, expected) => {
      const text = allowedPlaces(entry);

      expect(text).toBe(expected);
    });
  });
});
