import type { ESLintUtils, TSESLint } from '@typescript-eslint/utils';

import type { MessageIds, Options } from './call-result-name.type.ts';

const docs: TSESLint.RuleMetaDataDocs = {
  description: 'Disallow reading a property directly from the result of a function call'
};

const messages: Record<MessageIds, string> = {
  nameResult: "Give the result of '{{ call }}' a name, then read '{{ property }}' from it.",
  nameInjected: "Keep '{{ call }}' in a field or constant of its own, then use '{{ property }}' from it."
};

export const meta: ESLintUtils.NamedCreateRuleMeta<MessageIds, unknown, Options> = {
  type: 'suggestion',
  docs,
  schema: [],
  defaultOptions: [],
  messages
};
