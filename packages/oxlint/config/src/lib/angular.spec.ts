import type { OxlintConfig } from 'oxlint';
import { describe, expect, it } from 'vitest';

import { fileUrlFlags, ruleAt } from '../test/utils/preset.spec.util.ts';
import { resolveOxlintConfig } from '../utils/resolve-oxlint-config.util.ts';
import { angular } from './angular.ts';

const UNSET_FIELDS: (keyof OxlintConfig)[] = ['rules', 'globals', 'settings'];

const TYPED_RULES: string[] = [
  '@angular-eslint/no-developer-preview',
  '@angular-eslint/no-experimental',
  '@angular-eslint/no-uncalled-signals',
  '@angular-eslint/reactive-context-must-read-signal',
  'lint-suite-angular/no-unused-angular-fields'
];

const GUARD_SEVERITIES: [string, string | undefined][] = [
  ['src/app/orders.guard.ts', 'error'],
  ['src/lib/domain-logic/orders.guard.ts', 'error'],
  ['src/lib/orders.guard.ts', undefined],
  ['src/app/feature/orders.guard.ts', 'off'],
  ['src/app/orders.guard.spec.ts', 'off']
];

describe('FEATURE: angular', () => {
  describe('GIVEN the config', () => {
    it('WHEN it is read THEN the default correctness set is off', () => {
      const categories = angular.categories;

      expect(categories).toStrictEqual({ correctness: 'off' });
    });

    it('WHEN its JS plugin specifiers are read THEN every plugin is a file URL', () => {
      const flags = fileUrlFlags(angular);

      expect(flags).toStrictEqual([true, true, true, true]);
    });

    it.each(UNSET_FIELDS)('WHEN its top-level %s are read THEN none are set', (field) => {
      const value = angular[field];

      expect(value).toBeUndefined();
    });
  });

  describe('GIVEN a TypeScript file', () => {
    it('WHEN prefer-on-push-component-change-detection is read THEN it allows explicit OnPush', () => {
      const rule = '@angular-eslint/prefer-on-push-component-change-detection';
      const entry = ruleAt(angular, 'src/a.ts', rule);

      expect(entry).toStrictEqual(['error', { allowExplicitOnPush: true }]);
    });

    it.each(TYPED_RULES)('WHEN %s is read THEN it is absent', (rule) => {
      const entry = ruleAt(angular, 'src/a.ts', rule);

      expect(entry).toBeUndefined();
    });

    it('WHEN its globals are resolved THEN browser and node names are present', () => {
      const resolved = resolveOxlintConfig(angular, 'src/a.ts');

      expect(resolved.globals).toMatchObject({
        window: 'readonly',
        process: 'readonly'
      });
    });
  });

  describe('GIVEN the entry for route guard types', () => {
    it.each(GUARD_SEVERITIES)('WHEN it is read for %s THEN it is %s', (file, expected) => {
      const entries = [ruleAt(angular, file, 'typescript/no-restricted-types')];
      const [severity] = entries.flat();

      expect(severity).toBe(expected);
    });
  });

  describe('GIVEN a JavaScript file', () => {
    it('WHEN an angular rule is read THEN it is absent', () => {
      const rule = '@angular-eslint/prefer-inject';
      const entry = ruleAt(angular, 'src/a.js', rule);

      expect(entry).toBeUndefined();
    });
  });
});
