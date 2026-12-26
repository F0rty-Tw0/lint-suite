import type { ESLintUtils, JSONSchema, TSESLint } from '@typescript-eslint/utils';

import type { MessageIds, Options, RuleOptions } from './no-unused-exports.type.ts';

const entryPointDefaults: string[] = [
  '**/main.ts',
  '**/main.*.ts',
  '**/public-api.ts',
  '**/src/index.ts',
  '**/*.config.ts',
  '**/*.config.mts',
  '**/*.config.cts',
  '**/*.spec.ts',
  '**/*.spec.util.ts',
  '**/*.stub.ts',
  '**/*.mock.ts',
  '**/*.d.ts',
  '**/*.stories.ts',
  '**/environment*.ts'
];

export const STAR_NAME = '*';

const docs: TSESLint.RuleMetaDataDocs = {
  description: 'Disallow exports that no other file in the TypeScript program imports'
};

const messages: Record<MessageIds, string> = {
  unusedExport: "Export '{{ name }}' is not imported by another file of this TypeScript project.",
  unusedModule: 'This module exports names, but no file of this TypeScript project imports it.'
};

const entryPointItemsSchema: JSONSchema.JSONSchema4 = { type: 'string' };

const entryPointsSchema: JSONSchema.JSONSchema4 = {
  type: 'array',
  items: entryPointItemsSchema,
  description: 'Globs whose files are treated as project entry points.'
};

const properties: Record<string, JSONSchema.JSONSchema4> = {
  entryPoints: entryPointsSchema
};

const optionsSchema: JSONSchema.JSONSchema4 = {
  type: 'object',
  properties,
  additionalProperties: false
};

const schema: JSONSchema.JSONSchema4[] = [optionsSchema];

const ruleDefaults: RuleOptions = { entryPoints: [...entryPointDefaults] };

const defaultOptions: Options = [ruleDefaults];

export const meta: ESLintUtils.NamedCreateRuleMeta<MessageIds, unknown, Options> = {
  type: 'problem',
  docs,
  schema,
  defaultOptions,
  messages
};
