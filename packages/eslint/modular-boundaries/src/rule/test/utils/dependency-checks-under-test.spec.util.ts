import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import json from '@eslint/json';
import type { FixtureWorkspace } from '@lint-suite/rule-test-support/common/fixture-workspace.type.ts';
import { LINTER_LANGUAGE_OPTIONS_STUB } from '@lint-suite/rule-test-support/stubs/linter-config.stub.ts';
import { Linter, RuleTester } from 'eslint';
import type { ESLint } from 'eslint';
import { describe, test } from 'vitest';

import plugin from '../../../index.ts';
import type { DependencyChecksOptions } from '../../common/dependency-checks.type.ts';

const pluginRule = plugin.rules?.['dependency-checks'];

assert.ok(pluginRule);

const rule: NonNullable<ESLint.Plugin['rules']>[string] = pluginRule;

RuleTester.describe = describe;
RuleTester.it = test;
RuleTester.itOnly = test.only;

export { rule };

export const ruleName = 'modular-boundaries/dependency-checks';

export const jsonRuleTester = (): RuleTester => {
  const plugins = { json };
  const config: Linter.Config = { plugins, language: 'json/json' };

  return new RuleTester(config);
};

/** A case linting `code` as `filename`. */
export const packageCase = (
  name: string,
  filename: string,
  code: string,
  options: DependencyChecksOptions = {}
): RuleTester.ValidTestCase => {
  const testCase: RuleTester.ValidTestCase = {
    name,
    filename,
    code,
    options: [options]
  };

  return testCase;
};

/** Lints `code` as `filename` with `.json` on `json/json` and `.ts` on the TS parser; throws on invalid options. */
export const lintWithDependencyChecks = (
  directory: string,
  filename: string,
  code: string,
  options: DependencyChecksOptions | Record<string, unknown> = {}
): Linter.LintMessage[] => {
  const ruleEntry: Linter.RuleEntry = ['error', options];
  const rules = { [ruleName]: ruleEntry };
  const plugins = { json, 'modular-boundaries': plugin };
  const jsonConfig: Linter.Config = {
    files: ['**/*.json'],
    language: 'json/json'
  };
  const tsConfig: Linter.Config = {
    files: ['**/*.ts'],
    languageOptions: LINTER_LANGUAGE_OPTIONS_STUB
  };
  const ruleConfig: Linter.Config = {
    files: ['**/*.json', '**/*.ts'],
    plugins,
    rules
  };
  const linter = new Linter({ cwd: directory });

  return linter.verify(code, [jsonConfig, tsConfig, ruleConfig], filename);
};

/** Writes `<projectDir>/node_modules/<name>/package.json` with `version` into the workspace copy. */
export const writeInstalled = (workspace: FixtureWorkspace, name: string, version: string, projectDir = ''): void => {
  const directory = workspace.file(join(projectDir, 'node_modules', name));
  const manifest = JSON.stringify({ name, version });

  mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, 'package.json'), manifest);
};
