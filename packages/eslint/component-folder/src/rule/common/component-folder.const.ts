import type { ESLintUtils, JSONSchema, TSESLint } from '@typescript-eslint/utils';

import type { MessageIds, Options } from './component-folder.type.ts';

const docs: TSESLint.RuleMetaDataDocs = {
  description: 'Require a folder of its own for each component with files of its own'
};

const messages: Record<MessageIds, string> = {
  severalComponents: "This folder holds more than one component with files of its own. Move this one to '{{target}}'.",
  folderName: "The folder of a component has the name of its file. Move this one to '{{target}}'."
};

const requireFolderSchema: JSONSchema.JSONSchema4 = {
  type: 'boolean',
  description: 'Also report a component that is alone directly in its layer folder, such as `feature/verse.component.ts`.'
};

const properties: Record<string, JSONSchema.JSONSchema4> = { requireFolder: requireFolderSchema };

const optionsSchema: JSONSchema.JSONSchema4 = { type: 'object', properties, additionalProperties: false };

const schema: JSONSchema.JSONSchema4[] = [optionsSchema];

const defaultOptions: Options = [{ requireFolder: false }];

export const meta: ESLintUtils.NamedCreateRuleMeta<MessageIds, unknown, Options> = {
  type: 'problem',
  docs,
  schema,
  defaultOptions,
  messages
};
