import type { ESLintUtils, JSONSchema, TSESLint } from '@typescript-eslint/utils';

import type { MessageIds, Options } from './util-purity.type.ts';

const DEFAULT_BANNED_MODULES: string[] = [
  'node:fs',
  'fs',
  'node:fs/promises',
  'fs/promises',
  'node:child_process',
  'child_process',
  'node:os',
  'os',
  'node:process',
  'process',
  'node:http',
  'http',
  'node:https',
  'https',
  'node:net',
  'net',
  'node:worker_threads',
  'worker_threads'
];

const docs: TSESLint.RuleMetaDataDocs = {
  description:
    'Disallow impure, I/O-touching, or nondeterministic code inside utils/ folders and *.util.ts files, and require the *.util.ts name inside utils/'
};

const messages: Record<MessageIds, string> = {
  impureImport: "Importing '{{ source }}' makes this util impure; utils must not perform I/O.",
  moduleLet: 'Module-level `let` creates mutable shared state; utils must be pure.',
  moduleState:
    'Module-level Map/Set/WeakMap/WeakSet is mutable shared state; utils must be pure. Type a constant lookup as ReadonlyMap or ReadonlySet.',
  ambientAccess: "Accessing ambient '{{ name }}' makes this util impure and environment-dependent.",
  nondeterministic: "'{{ name }}' is nondeterministic; a util must return the same output for the same input.",
  impureCall: "Calling '{{ name }}' makes this util impure or side-effecting.",
  utilName: "A file in a utils/ folder must be named *.util.ts; rename '{{ name }}' or move it out of utils/."
};

const stringItems: JSONSchema.JSONSchema4 = { type: 'string' };

const bannedModulesSchema: JSONSchema.JSONSchema4 = {
  type: 'array',
  items: stringItems,
  description: 'Import sources that are forbidden inside util files.'
};

const properties: Record<string, JSONSchema.JSONSchema4> = {
  bannedModules: bannedModulesSchema
};

const optionsSchema: JSONSchema.JSONSchema4 = {
  type: 'object',
  properties,
  additionalProperties: false
};

const schema: JSONSchema.JSONSchema4[] = [optionsSchema];

const defaultOptions: Options = [{ bannedModules: DEFAULT_BANNED_MODULES }];

export const meta: ESLintUtils.NamedCreateRuleMeta<MessageIds, unknown, Options> = {
  type: 'problem',
  docs,
  schema,
  defaultOptions,
  messages
};

export const MODULE_SOURCE_SELECTOR =
  'ImportDeclaration, ExportNamedDeclaration, ExportAllDeclaration, ImportExpression, TSImportEqualsDeclaration';

const MODULE_LEVEL = ':matches(Program, Program > ExportNamedDeclaration)';

export const MODULE_LET_SELECTOR = `${MODULE_LEVEL} > VariableDeclaration[kind="let"][declare!=true]`;

export const MODULE_STATE_SELECTOR = `${MODULE_LEVEL} > VariableDeclaration > VariableDeclarator[init.type="NewExpression"][init.callee.name=/^(Map|Set|WeakMap|WeakSet)$/]`;

const AMBIENT_GLOBALS: string[] = [
  'process',
  'globalThis',
  'window',
  'document',
  'localStorage',
  'sessionStorage',
  'console',
  'navigator',
  'location',
  'history',
  'CSS',
  'MutationObserver',
  'ResizeObserver',
  'IntersectionObserver'
];

const IMPURE_CALLS: string[] = [
  'setTimeout',
  'setInterval',
  'queueMicrotask',
  'setImmediate',
  'requestAnimationFrame',
  'fetch',
  'matchMedia',
  'inject',
  'require'
];

export const IMPURE_CALL_NAMES: ReadonlySet<string> = new Set(IMPURE_CALLS);

export const AMBIENT_REFERENCE_NAMES: ReadonlySet<string> = new Set([...AMBIENT_GLOBALS, ...IMPURE_CALLS]);

export const AMBIENT_GLOBAL_NAMES: ReadonlySet<string> = new Set(AMBIENT_GLOBALS);

const NONDETERMINISTIC_SELECTORS: string[] = [
  'MemberExpression[computed=false][object.name="Date"][property.name="now"]',
  'MemberExpression[computed=false][object.name="Math"][property.name="random"]',
  'MemberExpression[computed=false][object.name="performance"][property.name="now"]',
  'MemberExpression[computed=false][object.name="crypto"][property.name="randomUUID"]'
];

export const NONDETERMINISTIC_SELECTOR = NONDETERMINISTIC_SELECTORS.join(', ');

export const NEW_DATE_SELECTOR = 'NewExpression[callee.name="Date"][arguments.length=0]';

export const CALL_SELECTOR = 'CallExpression[callee.type="Identifier"]';
