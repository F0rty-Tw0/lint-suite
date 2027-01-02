import type { ESLintUtils, TSESLint } from '@typescript-eslint/utils';

import type { MessageIds, Options } from './no-cross-slice-import.type.ts';

const docs: TSESLint.RuleMetaDataDocs = {
  description: 'Disallow a feature slice from importing another slice past its API, or `shell/`'
};

const messages: Record<MessageIds, string> = {
  apiExportAll: 'Name what {{slice}}/api/index.ts exports: `export *` shows other slices everything.',
  apiExtraFile:
    "'{{slice}}/api/' may hold only index.ts. Put this code in its layer folder and export it from {{slice}}/api/index.ts.",
  apiForeignName: "'{{name}}' comes from '{{origin}}', not from slice '{{slice}}'. An API exports only what its own slice declares.",
  apiNotReExport:
    '{{slice}}/api/index.ts may only re-export by name. Put this code in its layer folder, and export it here with `export { … } from`.',
  circularSliceImport: 'These slices import each other: {{circle}}. Move what they share to a folder that is no slice.',
  crossSliceImport:
    "Slice '{{source}}' must not import this from slice '{{target}}'. Export it from {{target}}/api/index.ts, or move it to a folder that is no slice.",
  mutualSliceImport:
    "Slices '{{source}}' and '{{target}}' import each other; move what they share to a folder outside both, so that only one imports the other.",
  shellImport: "Slice '{{source}}' must not import shell/; let shell/ pass in what the slice needs."
};

export const meta: ESLintUtils.NamedCreateRuleMeta<MessageIds, unknown, Options> = {
  type: 'problem',
  docs,
  schema: [],
  defaultOptions: [],
  messages
};
