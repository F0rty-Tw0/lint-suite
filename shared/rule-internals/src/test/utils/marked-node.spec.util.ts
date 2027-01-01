import assert from 'node:assert/strict';

import { TSESLint } from '@typescript-eslint/utils';
import type { TSESTree } from '@typescript-eslint/utils';
import tseslint from 'typescript-eslint';

import type { FixOf, MarkedNode } from '../common/marked-node.type.ts';

const linter = new TSESLint.Linter({ configType: 'flat' });

/** A rule that reports the node in this range with the fix of `fixOf`. */
const markRule = ([start, end]: TSESTree.Range, fixOf: FixOf): TSESLint.RuleModule<'marked'> => {
  const messages = { marked: 'marked' };
  const meta: TSESLint.RuleMetaData<'marked'> = { type: 'problem', fixable: 'code', schema: [], messages };
  const create = ({ report, sourceCode }: Readonly<TSESLint.RuleContext<'marked', []>>): TSESLint.RuleListener => {
    const listeners: TSESLint.RuleListener = {
      '*'(node: TSESTree.Node): void {
        if (node.range[0] !== start || node.range[1] !== end) return;

        const fix = fixOf({ node, sourceCode });

        report({ node, messageId: 'marked', fix });
      }
    };

    return listeners;
  };
  const rule: TSESLint.RuleModule<'marked'> = { meta, create };

  return rule;
};

/** The code without the marks, after the fix that `fixOf` gives for the node between `«` and `»`. `null` without a fix. */
export const fixedCode = (marked: string, fixOf: FixOf): string | null => {
  const code = marked.replace(/[«»]/gu, '');
  const range: TSESTree.Range = [marked.indexOf('«'), marked.indexOf('»') - 1];
  const rule = markRule(range, fixOf);
  const rules = { rule };
  const plugin: TSESLint.FlatConfig.Plugin = { rules };
  const plugins = { spec: plugin };
  const languageOptions: TSESLint.FlatConfig.LanguageOptions = { parser: tseslint.parser };
  const ruleEntries: TSESLint.FlatConfig.Rules = { 'spec/rule': 'error' };
  const config: TSESLint.FlatConfig.Config = { languageOptions, plugins, rules: ruleEntries };
  const [message] = linter.verify(code, config);

  assert.equal(message?.messageId, 'marked', message?.message ?? 'the marks must surround one node');

  if (!message.fix) return null;

  const { range: fixed, text } = message.fix;

  return code.slice(0, fixed[0]) + text + code.slice(fixed[1]);
};

/** The node between `«` and `»` in the code. */
export const markedNode = (marked: string): MarkedNode => {
  const found: MarkedNode[] = [];

  fixedCode(marked, (node) => {
    found.push(node);

    return null;
  });

  const [first] = found;

  assert.ok(first);

  return first;
};
