import type { ESLintUtils, TSESLint } from '@typescript-eslint/utils';

import type { MessageIds, Options } from './no-inner-function.type.ts';

/** `max-params` of the `base` preset allows as many. */
export const MAX_PARAMETERS = 4;

const docs: TSESLint.RuleMetaDataDocs = {
  description: 'Disallow a named function inside another function when it can stand outside'
};

const messages: Record<MessageIds, string> = {
  movable: "'{{ name }}' uses nothing from the function around it; move it out.",
  movableWithArguments: "'{{ name }}' can stand outside this function; move it out and pass {{ values }} as arguments.",
  movableWithTypes:
    "'{{ name }}' uses only types from around it; move it out with its own type parameter, or move the local type out too."
};

export const meta: ESLintUtils.NamedCreateRuleMeta<MessageIds, unknown, Options> = {
  type: 'suggestion',
  docs,
  schema: [],
  defaultOptions: [],
  messages
};
