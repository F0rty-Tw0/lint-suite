import { describe, expect, it } from 'vitest';

import localPlugin from './local-plugin.ts';

const EXPECTED = [
  'arrow-fits-line',
  'chain-fits-line',
  'chain-receiver-name',
  'explicit-accessibility',
  'file-kind-placement',
  'max-condition-operands',
  'named-callback',
  'no-action-in-it',
  'no-call-in-condition',
  'no-commented-out-code',
  'no-grouped-condition',
  'no-inline-object-types',
  'no-inline-return-object',
  'no-nested-object-value',
  'no-spread-expression',
  'no-weak-optional-expect',
  'one-line-guard',
  'readonly-type-properties',
  'spec-beside-module',
  'ternary-branch-shape',
  'test-file-shape',
  'type-placement',
  'util-purity'
];

describe('FEATURE: local plugin', () => {
  describe('GIVEN the plugin module', () => {
    it('WHEN it is loaded THEN meta.name is local', () => {
      const name = localPlugin.meta?.name;

      expect(name).toBe('local');
    });

    it('WHEN it is loaded THEN it holds the 22 type-free rules plus the kept no-call-in-condition registration', () => {
      const rules = localPlugin.rules ?? {};

      const ruleNames = Object.keys(rules).sort();

      expect(ruleNames).toStrictEqual(EXPECTED);
    });
  });
});
