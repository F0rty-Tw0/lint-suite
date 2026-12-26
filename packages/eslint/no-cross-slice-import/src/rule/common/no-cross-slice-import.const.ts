import type { ESLintUtils, TSESLint } from '@typescript-eslint/utils';

import type { MessageIds, Options } from './no-cross-slice-import.type.ts';

/** A folder that holds one of these is a slice. */
export const LAYER_FOLDERS: string[] = ['feature', 'domain-logic', 'data-access', 'ui'];

export const SHELL_FOLDER = 'shell';

/** Never slices: the layers of an app without slices, its `app` folder, and folders that exist to be used by every slice. */
export const SHARED_FOLDERS: string[] = [
  ...LAYER_FOLDERS,
  SHELL_FOLDER,
  'app',
  'common',
  'config',
  'configs',
  'core',
  'e2e',
  'shared',
  'test',
  'testing',
  'tests',
  'utils'
];

/** An editor keeps the rule loaded, so new folders have to show up after a while. */
export const STALE_AFTER_MS = 10_000;

const docs: TSESLint.RuleMetaDataDocs = {
  description: 'Disallow a feature slice from importing another slice or `shell/`'
};

const messages: Record<MessageIds, string> = {
  crossSliceImport:
    "Slice '{{source}}' must not import slice '{{target}}'; move the shared code out of both, or connect them in shell/.",
  shellImport: "Slice '{{source}}' must not import shell/; let shell/ pass in what the slice needs."
};

export const meta: ESLintUtils.NamedCreateRuleMeta<MessageIds, unknown, Options> = {
  type: 'problem',
  docs,
  schema: [],
  defaultOptions: [],
  messages
};
