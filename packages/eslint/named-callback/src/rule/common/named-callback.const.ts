import type { ESLintUtils, JSONSchema, TSESLint } from '@typescript-eslint/utils';

import type { MessageIds, Options } from './named-callback.type.ts';

const docs: TSESLint.RuleMetaDataDocs = {
  description: 'Require a name for a callback with more than one statement'
};

const messages: Record<MessageIds, string> = {
  longCallback: 'This callback has {{ count }} statements. Move it to a named function above the call and pass the name.'
};

const calleeItems: JSONSchema.JSONSchema4 = { type: 'string' };

const ignoreCalleesSchema: JSONSchema.JSONSchema4 = {
  type: 'array',
  items: calleeItems,
  description: 'Last names of the callees that take a long callback. The list replaces the default.'
};

const properties: Record<string, JSONSchema.JSONSchema4> = { ignoreCallees: ignoreCalleesSchema };

const optionsSchema: JSONSchema.JSONSchema4 = { type: 'object', properties, additionalProperties: false };

const schema: JSONSchema.JSONSchema4[] = [optionsSchema];

const ignoreCallees = ['computed', 'effect', 'linkedSignal', 'afterNextRender', 'afterRenderEffect', 'Promise', 'Observable'];

const defaultOptions: Options = [{ ignoreCallees }];

export const meta: ESLintUtils.NamedCreateRuleMeta<MessageIds, unknown, Options> = {
  type: 'suggestion',
  docs,
  schema,
  defaultOptions,
  messages
};
