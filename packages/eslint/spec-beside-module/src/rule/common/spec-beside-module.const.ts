import type { ESLintUtils, JSONSchema, TSESLint } from '@typescript-eslint/utils';

import type { MessageIds, Options } from './spec-beside-module.type.ts';

/** `order.<suffix>.ts` is test code or a declaration file. */
export const TEST_SUFFIXES: ReadonlySet<string> = new Set([
  'spec',
  'test',
  'e2e',
  'e2e-spec',
  'bench',
  'suite',
  'stories',
  'story',
  'stub',
  'mock',
  'd'
]);

/** `order.<kind>.ts` declares data or wiring. */
export const DECLARATION_KINDS: ReadonlySet<string> = new Set([
  'type',
  'const',
  'token',
  'schema',
  'routes',
  'exception',
  'provider',
  'action',
  'actions',
  'config'
]);

export const ENTRY_FILES: ReadonlySet<string> = new Set(['index.ts', 'main.ts', 'main.server.ts', 'server.ts', 'test-setup.ts']);

export const LAYER_FOLDER = /^((feature|ui)(-.*)?|utils|data-access|domain-logic)$/;

/** Layers whose files need a spec even when they decide nothing. */
export const STRICT_LAYERS: ReadonlySet<string> = new Set(['domain-logic', 'utils']);

const DECISION_NODES = [
  'IfStatement',
  'ConditionalExpression',
  'SwitchStatement',
  'ForStatement',
  'ForOfStatement',
  'ForInStatement',
  'WhileStatement',
  'DoWhileStatement',
  'TryStatement',
  'LogicalExpression',
  'AssignmentExpression[operator="&&="]',
  'AssignmentExpression[operator="||="]',
  'AssignmentExpression[operator="??="]'
];

export const DECISION_SELECTOR = DECISION_NODES.join(', ');

const docs: TSESLint.RuleMetaDataDocs = {
  description:
    'Require a spec file beside each module in `domain-logic` or `utils`, and beside each other module that decides something'
};

const messages: Record<MessageIds, string> = {
  missingSpec:
    "No spec for '{{ module }}'. Add '{{ spec }}' beside it, or list the file under 'ignore' when an integration spec covers it."
};

const globItems: JSONSchema.JSONSchema4 = { type: 'string' };

const ignoreSchema: JSONSchema.JSONSchema4 = {
  type: 'array',
  items: globItems,
  description: 'Globs, matched below the workspace root, for files that an integration spec covers.'
};

const properties: Record<string, JSONSchema.JSONSchema4> = { ignore: ignoreSchema };

const optionsSchema: JSONSchema.JSONSchema4 = { type: 'object', properties, additionalProperties: false };

const schema: JSONSchema.JSONSchema4[] = [optionsSchema];

const defaultOptions: Options = [{ ignore: [] }];

export const meta: ESLintUtils.NamedCreateRuleMeta<MessageIds, unknown, Options> = {
  type: 'problem',
  docs,
  schema,
  defaultOptions,
  messages
};
