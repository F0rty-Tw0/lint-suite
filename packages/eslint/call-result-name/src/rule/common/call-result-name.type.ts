import type { TSESLint } from '@typescript-eslint/utils';

export type Options = [];

export type MessageIds = 'nameResult' | 'nameInjected';

export type RuleContext = Readonly<TSESLint.RuleContext<MessageIds, Options>>;
