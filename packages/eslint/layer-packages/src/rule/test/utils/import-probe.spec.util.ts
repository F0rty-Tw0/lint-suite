import { LINTER_CONFIG_STUB } from '@lint-suite/rule-test-support/stubs/linter-config.stub.ts';
import { ESLintUtils } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';
import { Linter } from 'eslint';
import type { ESLint } from 'eslint';

import { importedNames } from '../../utils/imported-names.util.ts';

const messages = { name: '{{ name }}' };
const probeMeta: TSESLint.RuleMetaData<'name', unknown, []> = { type: 'problem', schema: [], messages };

/** Reports each name of an import at its node. The names are read in a rule, since only a rule has the scopes. */
const probeRule = ESLintUtils.RuleCreator.withoutDocs({
  meta: probeMeta,
  create({ report, sourceCode }) {
    const listeners: TSESLint.RuleListener = {
      ImportDeclaration(declaration): void {
        for (const { name, node } of importedNames(declaration, sourceCode)) {
          const data = { name };

          report({ node, messageId: 'name', data });
        }
      }
    };

    return listeners;
  }
});

const rules = { name: probeRule };
const probe: ESLint.Plugin = {};

Object.assign(probe, { rules });

/** The names of the imports in the code, each with its column: `Store@10`. */
export const namesInCode = (code: string): string[] => {
  const linter = new Linter();
  const plugins = { probe };
  const ruleEntries: Linter.RulesRecord = { 'probe/name': 'error' };
  const config: Linter.Config = { ...LINTER_CONFIG_STUB, plugins, rules: ruleEntries };
  const reports = linter.verify(code, config, 'probe.ts');

  return reports.map(({ message, column }) => `${message}@${column}`);
};
