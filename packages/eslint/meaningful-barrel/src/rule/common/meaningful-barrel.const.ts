import type { ESLintUtils, TSESLint } from '@typescript-eslint/utils';

import type { MessageIds, Options } from './meaningful-barrel.type.ts';

export const INDEX_FILE = /^index\.[cm]?[jt]sx?$/;

const docs: TSESLint.RuleMetaDataDocs = {
  description: 'Disallow an `index.ts` barrel that re-exports one file or uses `export *`'
};

const messages: Record<MessageIds, string> = {
  singleFile: "This barrel only re-exports '{{source}}'. Delete it and import that file directly.",
  exportAll:
    "`export *` from '{{source}}' hides nothing. Name the exports that others need, or delete this barrel and import the files directly."
};

export const meta: ESLintUtils.NamedCreateRuleMeta<MessageIds, unknown, Options> = {
  type: 'problem',
  docs,
  schema: [],
  defaultOptions: [],
  messages
};
