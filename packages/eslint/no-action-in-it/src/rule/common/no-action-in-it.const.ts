import type { ESLintUtils, JSONSchema, TSESLint } from '@typescript-eslint/utils';

import type { MessageIds, Options } from './no-action-in-it.type.ts';

const DEFAULT_ASSERTION_PATTERNS = ['^(expect|assert)([A-Z_]|$)'];

const docs: TSESLint.RuleMetaDataDocs = {
  description: 'Disallow an action directly inside an `it` or `test` block, so that the block only asserts'
};

const messages: Record<MessageIds, string> = {
  actionInTest: 'This is an action. Move it to a `beforeEach` or to the `describe` block, and only assert here.',
  awaitedValueInTest: 'This waits for the result of an action. Await it in a `beforeEach`, and only assert here.'
};

const stringItems: JSONSchema.JSONSchema4 = { type: 'string' };

const assertionPatterns: JSONSchema.JSONSchema4 = {
  type: 'array',
  items: stringItems,
  description:
    'Regular expressions for the names of assertion functions. A call is an assertion when the first name of its chain or the name it calls matches one of them. Replaces the default list.'
};

const allowAwaitedValues: JSONSchema.JSONSchema4 = {
  type: 'boolean',
  description: 'Allow a variable that takes its value from an `await`, such as `const text = await response.text()`.'
};

const properties: Record<string, JSONSchema.JSONSchema4> = { assertionPatterns, allowAwaitedValues };

const optionsSchema: JSONSchema.JSONSchema4 = { type: 'object', properties, additionalProperties: false };

const schema: JSONSchema.JSONSchema4[] = [optionsSchema];

const defaultOptions: Options = [{ assertionPatterns: DEFAULT_ASSERTION_PATTERNS, allowAwaitedValues: false }];

export const meta: ESLintUtils.NamedCreateRuleMeta<MessageIds, unknown, Options> = {
  type: 'suggestion',
  docs,
  schema,
  defaultOptions,
  messages
};
