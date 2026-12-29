import { TSESTree } from '@typescript-eslint/utils';
import type { ESLintUtils, JSONSchema, TSESLint } from '@typescript-eslint/utils';

import type { MessageIds, Options, RuleOptions } from './no-call-in-condition.type.ts';

export const HOISTABLE_PARENTS: ReadonlySet<TSESTree.AST_NODE_TYPES> = new Set([
  TSESTree.AST_NODE_TYPES.BlockStatement,
  TSESTree.AST_NODE_TYPES.Program,
  TSESTree.AST_NODE_TYPES.StaticBlock,
  TSESTree.AST_NODE_TYPES.SwitchCase,
  TSESTree.AST_NODE_TYPES.TSModuleBlock
]);

export const PREDICATE_PATTERNS: string[] = ['^(is|has)[A-Z]'];

const docs: TSESLint.RuleMetaDataDocs = {
  description: 'Disallow a function call inside an if condition or a boolean const that feeds one'
};

const messages: Record<MessageIds, string> = {
  callInCondition:
    "Call '{{ callee }}' decides inside a condition. Write `const <name> = {{ code }};` above the statement and test `<name>`. If the call may only run after an earlier check, put that check in its own guard first.",
  hoistCall: "Assign the call to '{{ name }}' above the statement."
};

const patternSchema: JSONSchema.JSONSchema4 = { type: 'string' };

const allowPredicatesSchema: JSONSchema.JSONSchema4 = {
  type: 'array',
  items: patternSchema,
  description: 'Regular expression sources for callee names treated as type predicates when no TypeScript program is available.'
};

const properties: Record<string, JSONSchema.JSONSchema4> = {
  allowPredicates: allowPredicatesSchema
};

const optionsSchema: JSONSchema.JSONSchema4 = {
  type: 'object',
  properties,
  additionalProperties: false
};

const schema: JSONSchema.JSONSchema4[] = [optionsSchema];

const ruleDefaults: RuleOptions = {
  allowPredicates: PREDICATE_PATTERNS
};

const defaultOptions: Options = [ruleDefaults];

export const meta: ESLintUtils.NamedCreateRuleMeta<MessageIds, unknown, Options> = {
  type: 'suggestion',
  docs,
  hasSuggestions: true,
  schema,
  defaultOptions,
  messages
};
