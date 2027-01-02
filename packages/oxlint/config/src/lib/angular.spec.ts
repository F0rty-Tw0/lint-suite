import { BROWSER_GLOBAL_RESTRICTIONS } from '@lint-suite/rule-internals/common/angular-restrictions.const.ts';
import { LAYER_FETCH } from '@lint-suite/rule-internals/common/layer-fetch.const.ts';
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

const BROWSER_BAN = ['error', ...BROWSER_GLOBAL_RESTRICTIONS];
const LAYER_BAN = ['error', { ...LAYER_FETCH, globals: [...BROWSER_GLOBAL_RESTRICTIONS, ...LAYER_FETCH.globals] }];

const GLOBALS_ENTRIES: [string, unknown][] = [
  ['src/app/orders/orders.component.ts', BROWSER_BAN],
  ['libs/x/src/lib/a.ts', BROWSER_BAN],
  ['src/app/orders/data-access/orders.ts', BROWSER_BAN],
  ['src/app/orders/feature/orders.ts', LAYER_BAN],
  ['src/app/orders/feature/orders.worker.ts', ['error', LAYER_FETCH]],
  ['src/app/orders/orders.spec.ts', 'off'],
  ['src/app/orders/orders.worker.ts', 'off'],
  ['src/main.ts', 'off'],
  ['extension/content.ts', undefined],
  ['extension/content.story.ts', undefined],
  ['extension/content.e2e-spec.ts', undefined],
  ['apps/x/extension/feature/content/draggable.ts', undefined]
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

  describe('GIVEN the entry for browser globals', () => {
    it.each(GLOBALS_ENTRIES)('WHEN it is read for %s THEN it is %j', (file, expected) => {
      const entry = ruleAt(angular, file, 'eslint/no-restricted-globals');

      expect(entry).toStrictEqual(expected);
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
