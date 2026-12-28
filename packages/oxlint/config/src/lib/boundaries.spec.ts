import { describe, expect, it } from 'vitest';

import { fileUrlFlags, ruleAt } from '../test/utils/preset.spec.util.ts';
import { resolveOxlintConfig } from '../utils/resolve-oxlint-config.util.ts';
import { boundaries } from './boundaries.ts';

describe('FEATURE: boundaries', () => {
  describe('GIVEN a TypeScript file', () => {
    it('WHEN boundaries/dependencies is read THEN it disallows by default', () => {
      const entry = ruleAt(boundaries, 'src/a.ts', 'boundaries/dependencies');

      expect(entry).toMatchObject(['error', { default: 'disallow' }]);
    });

    it('WHEN file-kind-placement is read THEN it is an error', () => {
      const entry = ruleAt(boundaries, 'src/a.ts', 'local/file-kind-placement');

      expect(entry).toBe('error');
    });

    it('WHEN meaningful-barrel is read THEN it is an error', () => {
      const rule = 'meaningful-barrel/meaningful-barrel';
      const entry = ruleAt(boundaries, 'src/a.ts', rule);

      expect(entry).toBe('error');
    });

    it('WHEN its settings are resolved THEN the elements and the resolver are set', () => {
      const resolved = resolveOxlintConfig(boundaries, 'src/a.ts');

      const keys = Object.keys(resolved.settings);

      expect(keys).toStrictEqual(['boundaries/root-path', 'boundaries/elements', 'boundaries/files', 'import/resolver']);
    });
  });

  describe('GIVEN a story file', () => {
    it('WHEN boundaries/dependencies is read THEN it is off', () => {
      const rule = 'boundaries/dependencies';
      const entry = ruleAt(boundaries, 'src/a.stories.ts', rule);

      expect(entry).toBe('off');
    });
  });

  describe('GIVEN a CommonJS file', () => {
    it('WHEN modular-boundaries is read THEN it is absent', () => {
      const rule = 'modular-boundaries/modular-boundaries';
      const entry = ruleAt(boundaries, 'src/a.cjs', rule);

      expect(entry).toBeUndefined();
    });
  });

  describe('GIVEN the config', () => {
    it('WHEN its top-level globals are read THEN none are set', () => {
      const globals = boundaries.globals;

      expect(globals).toBeUndefined();
    });

    it('WHEN its top-level env are read THEN none are set', () => {
      const env = boundaries.env;

      expect(env).toBeUndefined();
    });

    it('WHEN its JS plugin specifiers are read THEN all plugins are file URLs', () => {
      const flags = fileUrlFlags(boundaries);

      expect(flags).toStrictEqual([true, true, true, true, true]);
    });
  });
});
