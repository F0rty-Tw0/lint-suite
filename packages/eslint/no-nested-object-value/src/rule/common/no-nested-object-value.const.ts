import type { ESLintUtils, JSONSchema, TSESLint } from '@typescript-eslint/utils';

import type { MessageIds, Options } from './no-nested-object-value.type.ts';

const DEFAULT_CONFIG_FILES: string[] = ['**/*.config.{ts,mts,cts,js,mjs,cjs}', '**/eslint.config.*', '**/*.schema.ts'];

const docs: TSESLint.RuleMetaDataDocs = {
  description:
    'Require a nested object literal, array of objects, conditional, or chained call used as a property value to be named as a constant first'
};

const messages: Record<MessageIds, string> = {
  nestedValue:
    "Property '{{ key }}' holds a nested value inline. Write `const {{ name }} = {{ code }};` above the statement and use `{{ name }}` here."
};

const configFilesItemsSchema: JSONSchema.JSONSchema4 = { type: 'string' };

const configFilesSchema: JSONSchema.JSONSchema4 = {
  type: 'array',
  items: configFilesItemsSchema
};

const properties: Record<string, JSONSchema.JSONSchema4> = {
  configFiles: configFilesSchema
};

const optionsSchema: JSONSchema.JSONSchema4 = {
  type: 'object',
  properties,
  additionalProperties: false
};

const schema: JSONSchema.JSONSchema4[] = [optionsSchema];

const defaultOptions: Options = [{ configFiles: DEFAULT_CONFIG_FILES }];

export const meta: ESLintUtils.NamedCreateRuleMeta<MessageIds, unknown, Options> = {
  type: 'suggestion',
  docs,
  hasSuggestions: true,
  schema,
  defaultOptions,
  messages
};
