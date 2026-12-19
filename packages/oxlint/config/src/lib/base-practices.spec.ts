import { describe, expect, it } from 'vitest';

import { fileUrlFlags, ruleAt } from '../test/utils/preset.spec.util.ts';
import { basePractices } from './base-practices.ts';

describe('FEATURE: basePractices', () => {
  describe('GIVEN a TypeScript file', () => {
    it('WHEN eslint/no-console is read THEN it warns and allows warn and error', () => {
      const entry = ruleAt(basePractices, 'src/a.ts', 'eslint/no-console');

      expect(entry).toStrictEqual(['warn', { allow: ['warn', 'error'] }]);
    });
  });

  describe('GIVEN a JavaScript file', () => {
    it('WHEN eslint/eqeqeq is read THEN it keeps the null exception', () => {
      const entry = ruleAt(basePractices, 'src/a.js', 'eslint/eqeqeq');

      expect(entry).toStrictEqual(['error', 'always', { null: 'ignore' }]);
    });
  });

  describe('GIVEN the config', () => {
    it('WHEN its JS plugin specifier is read THEN it is a file URL', () => {
      const flags = fileUrlFlags(basePractices);

      expect(flags).toStrictEqual([true]);
    });
  });
});
