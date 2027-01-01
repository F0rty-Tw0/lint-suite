import assert from 'node:assert/strict';

import { LINTER_CONFIG_STUB } from '@lint-suite/rule-test-support/stubs/linter-config.stub.ts';
import { ESLintUtils } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';
import { Linter } from 'eslint';
import type { ESLint } from 'eslint';

import type { ClassNode } from '../../common/no-public-writable-signal.type.ts';
import type { ParsedClass } from '../common/parsed-class.type.ts';

const docs: TSESLint.RuleMetaDataDocs = { description: 'Keep the first class' };
const meta: ESLintUtils.NamedCreateRuleMeta<never, unknown, []> = { type: 'problem', docs, schema: [], messages: {} };
const ruleSettings: Linter.RulesRecord = { 'test/first-class': 'error' };

/** The first class of `code`, with the scopes that ESLint gives to a rule. */
export const parseClass = (code: string): ParsedClass => {
  const found: ParsedClass[] = [];

  const firstClass = ESLintUtils.RuleCreator.withoutDocs({
    meta,
    create({ sourceCode }): TSESLint.RuleListener {
      const keepClass = (node: ClassNode): void => {
        found.push({ node, sourceCode });
      };

      const listeners: TSESLint.RuleListener = { ClassDeclaration: keepClass, ClassExpression: keepClass };

      return listeners;
    }
  });

  const plugin: ESLint.Plugin = {};
  const rules = { 'first-class': firstClass };

  Object.assign(plugin, { rules });

  const plugins: Record<string, ESLint.Plugin> = { test: plugin };
  const config: Linter.Config = { ...LINTER_CONFIG_STUB, plugins, rules: ruleSettings };
  const linter = new Linter();

  linter.verify(code, [config], { filename: 'room.service.ts' });

  const [parsed] = found;

  assert.ok(parsed, 'the code must hold a class');

  return parsed;
};
