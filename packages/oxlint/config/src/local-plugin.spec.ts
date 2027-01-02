import { describe, expect, it } from 'vitest';

import localPlugin from './local-plugin.ts';

const EXPECTED = [
  'arrow-fits-line',
  'barrel-layers',
  'call-result-name',
  'chain-fits-line',
  'chain-receiver-name',
  'component-folder',
  'explicit-accessibility',
  'file-kind-placement',
  'layer-packages',
  'max-condition-operands',
  'named-callback',
  'no-action-in-it',
  'no-call-in-condition',
  'no-commented-out-code',
  'no-component-tag-query',
  'no-grouped-condition',
  'no-inline-object-types',
  'no-inline-return-object',
  'no-inner-function',
  'no-nested-object-value',
  'no-public-writable-signal',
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

    it('WHEN it is loaded THEN it holds the 29 type-free rules plus the kept no-call-in-condition registration', () => {
      const rules = localPlugin.rules ?? {};

      const ruleNames = Object.keys(rules).sort();

      expect(ruleNames).toStrictEqual(EXPECTED);
    });
  });
});
