import type { SlicePlace } from '@lint-suite/rule-internals/common/slices.type.ts';
import { describe, expect, it } from 'vitest';

import { importProblem } from './import-problem.ts';
import { fixtureFile } from './test/utils/rule-under-test.spec.util.ts';

const placeIn = (folder: string, name: string, isLibrary: boolean): SlicePlace => {
  const container = `${fixtureFile(folder).replaceAll('\\', '/')}/`;
  const place: SlicePlace = { container, isLibrary, name, rest: 'feature/a.ts' };

  return place;
};

const SERVER = placeIn('server/src', 'orders', false);
const LIBRARY = placeIn('library/src/lib', 'language', true);

describe('FEATURE: problem of an import', () => {
  describe('GIVEN a slice of an app', () => {
    it.each([
      ['users/api', undefined],
      ['users/index.ts', 'crossSliceImport'],
      ['shell/server.ts', 'shellImport'],
      ['books', undefined],
      ['formats/date.ts', undefined],
      ['orders/index.ts', undefined],
      ['', undefined]
    ])('WHEN it imports %s THEN the problem is %s', (path, expected) => {
      const problem = importProblem(SERVER, `${SERVER.container}${path}`);

      expect(problem?.messageId).toBe(expected);
    });
  });

  describe('GIVEN a slice of a library', () => {
    it.each([
      ['texts/data-access/load-texts.ts', 'mutualSliceImport'],
      ['swipe/domain-logic/swipe.ts', undefined],
      ['ui/feature/page.ts', undefined]
    ])('WHEN it imports %s THEN the problem is %s', (path, expected) => {
      const problem = importProblem(LIBRARY, `${LIBRARY.container}${path}`);

      expect(problem?.messageId).toBe(expected);
    });
  });
});
