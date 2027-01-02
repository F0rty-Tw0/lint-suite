import { buildWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { describe, expect, it } from 'vitest';

import { sliceCircle } from './slice-circles.ts';

/** A container with a slice per entry, which imports the API of the named slices. */
const containerOf = (imports: Record<string, string[]>): string => {
  const entries = Object.entries(imports).map(([slice, names]): [string, string] => {
    const lines = names.map((name) => `import '../../${name}/api';`);

    return [`src/${slice}/feature/${slice}.ts`, lines.join('\n')];
  });
  const root = buildWorkspace(Object.fromEntries(entries));

  return `${root.replaceAll('\\', '/')}/src/`;
};

describe('FEATURE: circles of slices', () => {
  describe('GIVEN a slice that imports another one', () => {
    it('WHEN the other one imports nothing THEN there is no circle', () => {
      const container = containerOf({ a: ['b'], b: [] });

      const circle = sliceCircle(container, 'a', 'b');

      expect(circle).toBeUndefined();
    });

    it('WHEN the other one imports it back THEN both are on the circle', () => {
      const container = containerOf({ a: ['b'], b: ['a'] });

      const circle = sliceCircle(container, 'a', 'b');

      expect(circle).toStrictEqual(['a', 'b', 'a']);
    });

    it('WHEN the other one is on a circle without it THEN there is no circle', () => {
      const container = containerOf({ a: ['b'], b: ['c'], c: ['b'] });

      const circle = sliceCircle(container, 'a', 'b');

      expect(circle).toBeUndefined();
    });
  });

  describe('GIVEN several ways back', () => {
    it('WHEN one is shorter THEN it is the circle', () => {
      const container = containerOf({ a: ['b'], b: ['c', 'e'], c: ['d'], d: ['a'], e: ['a'] });

      const circle = sliceCircle(container, 'a', 'b');

      expect(circle).toStrictEqual(['a', 'b', 'e', 'a']);
    });

    it('WHEN they have the same length THEN the names that come first in the alphabet win', () => {
      const container = containerOf({ a: ['b'], b: ['z', 'c'], c: ['y', 'x'], x: ['a'], y: ['a'], z: ['d'], d: ['a'] });

      const circle = sliceCircle(container, 'a', 'b');

      expect(circle).toStrictEqual(['a', 'b', 'c', 'x', 'a']);
    });
  });
});
