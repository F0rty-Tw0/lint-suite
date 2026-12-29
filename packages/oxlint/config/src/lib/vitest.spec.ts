import { describe, expect, it } from 'vitest';

import { ESLINT_JS_PLUGIN, LOCAL_PLUGIN } from '../common/js-plugin.const.ts';
import { ruleAt } from '../test/utils/preset.spec.util.ts';
import { vitest } from './vitest.ts';

const SPEC_BESIDE_MODULE = 'local/spec-beside-module';

describe('FEATURE: vitest', () => {
  describe('GIVEN the config', () => {
    it('WHEN it is read THEN the default correctness set is off', () => {
      const categories = vitest.categories;

      expect(categories).toStrictEqual({ correctness: 'off' });
    });

    it('WHEN its plugins are read THEN the native vitest plugin is on', () => {
      const plugins = vitest.plugins;

      expect(plugins).toStrictEqual(['vitest']);
    });

    it('WHEN its top-level jsPlugins are read THEN the eslint-js and local plugins are set', () => {
      const jsPlugins = vitest.jsPlugins;

      expect(jsPlugins).toStrictEqual([ESLINT_JS_PLUGIN, LOCAL_PLUGIN]);
    });
  });

  describe('GIVEN a spec file', () => {
    it.each(['src/a.spec.ts', 'src/a.test.ts', 'src/a.spec.js'])('WHEN %s is read THEN max-nested-describe caps at three', (file) => {
      const entry = ruleAt(vitest, file, 'vitest/max-nested-describe');

      expect(entry).toStrictEqual(['error', { max: 3 }]);
    });

    it('WHEN prefer-strict-equal is read THEN it is a warning', () => {
      const rule = 'vitest/prefer-strict-equal';
      const entry = ruleAt(vitest, 'src/a.spec.ts', rule);

      expect(entry).toBe('warn');
    });

    it.each(['vitest/no-duplicate-hooks', 'vitest/require-to-throw-message', 'local/no-weak-optional-expect'])(
      'WHEN %s is read THEN it is an error',
      (rule) => {
        const entry = ruleAt(vitest, 'src/a.spec.ts', rule);

        expect(entry).toBe('error');
      }
    );

    it('WHEN no-focused-tests is read THEN it carries no options', () => {
      const rule = 'vitest/no-focused-tests';
      const entry = ruleAt(vitest, 'src/a.spec.ts', rule);

      expect(entry).toBe('error');
    });
  });

  describe('GIVEN a non-spec file', () => {
    it.each(['src/a.ts', 'src/a.e2e.ts'])('WHEN %s is read THEN the rules for test files are absent', (file) => {
      const entry = ruleAt(vitest, file, 'vitest/valid-title');

      expect(entry).toBeUndefined();
    });
  });

  describe('GIVEN a module below src/', () => {
    it('WHEN spec-beside-module is read THEN it is an error', () => {
      const entry = ruleAt(vitest, 'src/order.ts', SPEC_BESIDE_MODULE);

      expect(entry).toBe('error');
    });
  });

  describe('GIVEN a module outside src/', () => {
    it('WHEN spec-beside-module is read THEN it is absent', () => {
      const entry = ruleAt(vitest, 'order.ts', SPEC_BESIDE_MODULE);

      expect(entry).toBeUndefined();
    });
  });
});
