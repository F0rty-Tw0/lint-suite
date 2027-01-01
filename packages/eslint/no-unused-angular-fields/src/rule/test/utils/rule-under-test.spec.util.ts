import assert from 'node:assert/strict';

import { LINTER_CONFIG_STUB } from '@lint-suite/rule-test-support/stubs/linter-config.stub.ts';
import { ruleTesterOf } from '@lint-suite/rule-test-support/utils/rule-tester.spec.util.ts';
import type { ESLint, Linter } from 'eslint';
import { vi } from 'vitest';

import plugin from '../../../index.ts';

const pluginRule = plugin.rules?.['no-unused-angular-fields'];

assert.ok(pluginRule);

export const rule: NonNullable<ESLint.Plugin['rules']>[string] = pluginRule;

type Analysis = 'local' | 'project';

type LintConfigOptions = {
  readonly analysis?: Analysis;
  readonly directory?: string;
  readonly options?: Record<string, boolean>;
};

type LintRuleOptions = {
  readonly [option: string]: Analysis | boolean | undefined;
  readonly analysis?: Analysis;
};

vi.setConfig({ testTimeout: 120_000 });

export const ruleName = 'no-unused-angular-fields/no-unused-angular-fields';

export const ruleTester = ruleTesterOf();

const projectLanguageOptions = (directory: string | undefined): Linter.LanguageOptions => {
  if (directory === undefined) {
    const localOptions: Linter.LanguageOptions = {};

    return localOptions;
  }

  // With CI=true the parser expects one run per file and ignores later edits.
  const parserOptions = {
    disallowAutomaticSingleRunInference: true,
    projectService: true,
    tsconfigRootDir: directory
  };
  const projectOptions: Linter.LanguageOptions = { parserOptions };

  return projectOptions;
};

const ruleOptionsFor = (analysis: Analysis | undefined, options: Record<string, boolean> | undefined): LintRuleOptions => {
  if (analysis === undefined) {
    const localOptions: LintRuleOptions = { ...options };

    return localOptions;
  }

  const projectOptions: LintRuleOptions = { analysis, ...options };

  return projectOptions;
};

export const lintConfig = ({ analysis, directory, options }: LintConfigOptions): Linter.Config => {
  const directoryOptions = projectLanguageOptions(directory);
  const languageOptions: Linter.LanguageOptions = {
    ...LINTER_CONFIG_STUB.languageOptions,
    ...directoryOptions
  };
  const plugins = { 'no-unused-angular-fields': plugin };
  const ruleOptions = ruleOptionsFor(analysis, options);
  const ruleEntry: Linter.RuleEntry = ['error', ruleOptions];
  const rules: Linter.RulesRecord = { [ruleName]: ruleEntry };
  const linterConfig: Linter.Config = {
    ...LINTER_CONFIG_STUB,
    languageOptions,
    plugins,
    rules
  };

  return linterConfig;
};
