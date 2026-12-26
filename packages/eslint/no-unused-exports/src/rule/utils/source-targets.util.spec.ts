import { describe, expect, it } from 'vitest';

import { targetMatcher } from './export-targets.util.ts';
import { sourceTargets } from './source-targets.util.ts';

const isSourceOf = (target: string, file: string): boolean => {
  const globs = sourceTargets(target);
  const matches = targetMatcher(globs);

  return matches(file);
};

describe('FEATURE: source files of package.json targets', () => {
  describe('GIVEN a target and one of its source files', () => {
    it.each([
      ['src/api.ts', 'src/api.ts'],
      ['dist/api.js', 'src/api.ts'],
      ['dist/api.d.ts', 'src/api.ts'],
      ['dist/api.mjs', 'src/api.mts'],
      ['dist/esm/orders/index.js', 'src/orders/index.ts'],
      ['dist/src/orders/index.js', 'src/orders/index.ts'],
      ['dist/lib/api.js', 'src/lib/api.ts'],
      ['orders/index.js', 'src/orders/index.ts'],
      ['api.js', 'api.ts'],
      ['dist/*/index.js', 'src/orders/index.ts']
    ])('WHEN the target is %s THEN %s matches', (target, file) => {
      expect(isSourceOf(target, file)).toBe(true);
    });
  });

  describe('GIVEN a target and another file', () => {
    it.each([
      ['src/api.ts', 'src/src/api.ts'],
      ['dist/index.js', 'src/orders/index.ts'],
      ['dist/orders/index.js', 'src/users/index.ts'],
      ['dist/orders/*.js', 'src/users/user.ts'],
      ['dist/theme.css', 'src/theme.ts']
    ])('WHEN the target is %s THEN %s does not match', (target, file) => {
      expect(isSourceOf(target, file)).toBe(false);
    });
  });
});
