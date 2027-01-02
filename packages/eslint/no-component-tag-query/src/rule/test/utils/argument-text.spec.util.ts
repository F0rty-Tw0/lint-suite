import { LINTER_CONFIG_STUB } from '@lint-suite/rule-test-support/stubs/linter-config.stub.ts';
import { ESLintUtils } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';
import { Linter } from 'eslint';
import type { ESLint } from 'eslint';

import { constantText } from '../../utils/constant-text.util.ts';

const messages = { text: '{{ text }}' };
const probeMeta: TSESLint.RuleMetaData<'text', unknown, []> = { type: 'problem', schema: [], messages };

/** Reports the text of the first argument of each call. The text is read in a rule, since only a rule has the scopes. */
const probeRule = ESLintUtils.RuleCreator.withoutDocs({
  meta: probeMeta,
  create({ report, sourceCode }) {
    const listeners: TSESLint.RuleListener = {
      CallExpression(node): void {
        const [argument] = node.arguments;

        if (!argument) return;

        const text = constantText(argument, sourceCode);

        if (text === undefined) return;

        const data = { text };

        report({ node, messageId: 'text', data });
      }
    };

    return listeners;
  }
});

const rules = { text: probeRule };
const probe: ESLint.Plugin = {};

Object.assign(probe, { rules });

/** The texts that `constantText` reads from the first arguments of the calls in the code. */
export const argumentTexts = (code: string): string[] => {
  const linter = new Linter();
  const plugins = { probe };
  const ruleEntries: Linter.RulesRecord = { 'probe/text': 'error' };
  const config: Linter.Config = { ...LINTER_CONFIG_STUB, plugins, rules: ruleEntries };
  const reports = linter.verify(code, config, 'probe.ts');

  return reports.map(({ message }) => message);
};
