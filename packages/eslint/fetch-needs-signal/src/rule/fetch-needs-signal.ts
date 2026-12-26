import { ESLintUtils } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import { isGlobalFetch } from './utils/global-fetch.util.ts';
import { argumentsState } from './utils/signal-state.util.ts';

type Options = [];
type MessageIds = 'missingSignal';

const docs: TSESLint.RuleMetaDataDocs = {
  description: 'Require a `signal` for every `fetch()` call, so that a request cannot hang'
};

const messages: Record<MessageIds, string> = {
  missingSignal: 'Pass a `signal`, such as `AbortSignal.timeout(5000)`, so that this request cannot hang.'
};

const meta: ESLintUtils.NamedCreateRuleMeta<MessageIds, unknown, Options> = {
  type: 'problem',
  docs,
  schema: [],
  messages
};

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/fetch-needs-signal#readme'
);

export default createRule<Options, MessageIds>({
  name: 'fetch-needs-signal',
  meta,
  create(context) {
    const { sourceCode } = context;

    const listeners: TSESLint.RuleListener = {
      CallExpression(node): void {
        const isFetch = isGlobalFetch(node.callee, sourceCode);

        if (!isFetch) return;

        const state = argumentsState(node.arguments, sourceCode);

        if (state === 'missing') context.report({ node, messageId: 'missingSignal' });
      }
    };

    return listeners;
  }
});
