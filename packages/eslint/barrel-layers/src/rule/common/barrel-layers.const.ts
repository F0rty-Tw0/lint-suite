import type { ESLintUtils, JSONSchema, TSESLint } from '@typescript-eslint/utils';

import type { MessageIds, Options } from './barrel-layers.type.ts';

export const DEFAULT_EXPORT = 'default';

/** What to do instead, by the layer of the importing file. */
export const LAYER_ADVICE: ReadonlyMap<string, string> = new Map([
  ['ui', 'Pass the value in as an input, or inject the service in `feature`.'],
  ['feature', 'Go through a service in `domain-logic`.'],
  [
    'domain-logic',
    'Let `feature` connect the two. Only a pure function may move to `utils`, and only a type or constant to `common`.'
  ],
  [
    'data-access',
    'Let `domain-logic` call it and pass the value in. Only a pure function may move to `utils`, and only a type or constant to `common`.'
  ],
  ['utils', 'Pass the value in as a parameter, or move this function to a layer that may import it.'],
  ['common', 'Move the code that needs it to another layer: `common` holds only what every layer may use.']
]);

export const TEST_CODE_ADVICE = 'Import it only in test code, and keep it out of the barrel.';

export const OTHER_ADVICE = 'Pass the value in, or move the code to a layer that may import it.';

const docs: TSESLint.RuleMetaDataDocs = {
  description: 'Disallow an import that reaches a forbidden layer through a barrel'
};

const messages: Record<MessageIds, string> = {
  forbiddenLayer:
    "'{{name}}' comes from '{{file}}', {{place}}. {{importer}} must not import it, also not through '{{source}}'. {{advice}}"
};

const selector: JSONSchema.JSONSchema4 = { type: ['array', 'object', 'string'] };
const kindsOfImport: JSONSchema.JSONSchema4 = { type: ['array', 'string'] };
const text: JSONSchema.JSONSchema4 = { type: 'string' };

/** The fields of a policy in `boundaries/dependencies`, which checks their values. */
const policyFields: Record<string, JSONSchema.JSONSchema4> = {
  allow: selector,
  dependency: selector,
  disallow: selector,
  from: selector,
  importKind: kindsOfImport,
  message: text,
  to: selector
};

const policySchema: JSONSchema.JSONSchema4 = { type: 'object', properties: policyFields, additionalProperties: false };

const policiesSchema: JSONSchema.JSONSchema4 = {
  type: 'array',
  items: policySchema,
  minItems: 1,
  description: 'The same list as in the option `policies` of `boundaries/dependencies`. What no policy allows is forbidden.'
};

const properties: Record<string, JSONSchema.JSONSchema4> = { policies: policiesSchema };

const optionsSchema: JSONSchema.JSONSchema4 = {
  type: 'object',
  properties,
  required: ['policies'],
  additionalProperties: false
};

/** An object, since the short form for an array cannot demand the options. */
const schema: JSONSchema.JSONSchema4 = { type: 'array', items: [optionsSchema], minItems: 1, maxItems: 1 };

export const meta: ESLintUtils.NamedCreateRuleMeta<MessageIds, unknown, Options> = {
  type: 'problem',
  docs,
  schema,
  defaultOptions: [],
  messages
};
