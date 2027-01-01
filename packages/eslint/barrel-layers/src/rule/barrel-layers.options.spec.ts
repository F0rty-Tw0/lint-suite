import { LINTER_CONFIG_STUB } from '@lint-suite/rule-test-support/stubs/linter-config.stub.ts';
import { Linter } from 'eslint';
import { describe, expect, it } from 'vitest';

import plugin from '../index.ts';
import { rule } from './test/utils/rule-under-test.spec.util.ts';

const MISSING_OPTIONS: [string, Linter.RuleEntry][] = [
  ['no options', 'error'],
  ['options without policies', ['error', {}]],
  ['an empty list of policies', ['error', { policies: [] }]]
];

const lintWith = (entry: Linter.RuleEntry): Linter.LintMessage[] => {
  const linter = new Linter();
  const plugins = { 'barrel-layers': plugin };
  const rules: Linter.RulesRecord = { 'barrel-layers/barrel-layers': entry };
  const config: Linter.Config = { ...LINTER_CONFIG_STUB, plugins, rules };

  return linter.verify('', config, 'a.ts');
};

describe('FEATURE: options of barrel-layers', () => {
  describe('GIVEN a config without the layer table', () => {
    it.each(MISSING_OPTIONS)('WHEN it has %s THEN the config is refused', (_name, entry) => {
      const lint = (): Linter.LintMessage[] => lintWith(entry);

      expect(lint).toThrow(/Key "barrel-layers\/barrel-layers"/);
    });
  });

  describe('GIVEN Oxlint, which checks the default options against the schema when it loads the plugin', () => {
    it('WHEN the plugin is loaded THEN there are no default options to refuse', () => {
      expect(rule.meta?.defaultOptions).toStrictEqual([]);
    });
  });
});
