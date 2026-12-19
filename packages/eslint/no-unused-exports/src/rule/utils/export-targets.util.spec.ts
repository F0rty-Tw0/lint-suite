import { describe, expect, it } from 'vitest';

import { exportTargets, targetMatcher } from './export-targets.util.ts';

const importConditions = { development: './a.ts' };
const conditions = { import: importConditions, default: './b.js' };
const NESTED_EXPORTS = { '.': conditions };

describe('FEATURE: package.json exports targets', () => {
  describe('GIVEN an exports value', () => {
    it.each<[string, unknown, string[]]>([
      ['a string', './src/index.ts', ['src/index.ts']],
      ['nested conditions', NESTED_EXPORTS, ['a.ts', 'b.js']],
      ['a fallback array', { '.': ['./a.ts', './b.ts'] }, ['a.ts', 'b.ts']],
      ['a blocked subpath', { './internal/*': null }, []],
      ['a package name as target', { '.': 'other-package' }, []],
      ['no exports', undefined, []]
    ])('WHEN it is %s THEN its relative targets are listed', (_name, value, expected) => {
      const targets = exportTargets(value);

      expect(targets).toStrictEqual(expected);
    });
  });

  describe('GIVEN targets with and without a wildcard', () => {
    it.each([
      ['src/index.ts', true],
      ['src/utils/a.ts', true],
      ['src/utils/nested/a.ts', true],
      ['src/utils/a.js', false],
      ['src/other.ts', false],
      ['nested/src/index.ts', false]
    ])('WHEN %s is matched THEN the result is %s', (path, expected) => {
      const matches = targetMatcher(['src/index.ts', 'src/utils/*.ts']);

      expect(matches(path)).toBe(expected);
    });

    it('WHEN there are no targets THEN nothing matches', () => {
      const matches = targetMatcher([]);

      expect(matches('src/index.ts')).toBe(false);
    });
  });
});
