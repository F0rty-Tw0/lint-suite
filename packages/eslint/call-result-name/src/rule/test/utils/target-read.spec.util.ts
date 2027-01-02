import assert from 'node:assert/strict';
import { join } from 'node:path';

import { LINTER_CONFIG_STUB, LINTER_LANGUAGE_OPTIONS_STUB } from '@lint-suite/rule-test-support/stubs/linter-config.stub.ts';
import { ESLintUtils } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';
import { Linter } from 'eslint';
import type { ESLint } from 'eslint';

import type { TargetRead } from '../common/target-read.type.ts';

const FIXTURE = join(import.meta.dirname, '..', 'fixtures', 'signals');

const readWith = (code: string, languageOptions: Linter.LanguageOptions): TargetRead => {
  const reads: TargetRead[] = [];
  const probeMeta: TSESLint.RuleMetaData<never, unknown, []> = { type: 'problem', schema: [], messages: {} };

  const probeRule = ESLintUtils.RuleCreator.withoutDocs({
    meta: probeMeta,
    create(context) {
      const listeners: TSESLint.RuleListener = {
        "MemberExpression[property.name='target']"(member: TargetRead['member']): void {
          reads.push({ member, context });
        }
      };

      return listeners;
    }
  });

  const probeRules = { read: probeRule };
  const probe: ESLint.Plugin = {};

  Object.assign(probe, { rules: probeRules });

  const plugins = { probe };
  const rules: Linter.RulesRecord = { 'probe/read': 'error' };
  const config: Linter.Config = { ...LINTER_CONFIG_STUB, languageOptions, plugins, rules };
  const linter = new Linter({ cwd: FIXTURE });
  const messages = linter.verify(code, config, join(FIXTURE, 'src', 'page.ts'));
  const [read] = reads;

  assert.deepEqual(messages, []);
  assert.ok(read, 'the code reads no property named target');

  return read;
};

/** The read of `target` in the code. ESLint reads the code, since only a lint run gives the nodes their parents. */
export const targetRead = (code: string): TargetRead => readWith(code, LINTER_LANGUAGE_OPTIONS_STUB);

/** As `targetRead`, with the types of the fixture project. */
export const typedTargetRead = (code: string): TargetRead => {
  const parserOptions = { projectService: true, tsconfigRootDir: FIXTURE };

  return readWith(code, { ...LINTER_LANGUAGE_OPTIONS_STUB, parserOptions });
};
