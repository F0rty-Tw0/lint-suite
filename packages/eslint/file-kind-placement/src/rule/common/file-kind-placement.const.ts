import type { ESLintUtils, JSONSchema, TSESLint } from '@typescript-eslint/utils';

import type { FileKinds, Layer, MessageIds, Options } from './file-kind-placement.type.ts';

export const LAYERS: Layer[] = ['feature', 'ui', 'domain-logic', 'data-access', 'utils', 'common'];

const kinds: FileKinds = {
  action: ['data-access'],
  actions: ['data-access'],
  api: ['data-access'],
  cache: ['data-access'],
  client: ['data-access'],
  component: ['feature', 'ui'],
  db: ['data-access'],
  directive: ['feature', 'ui'],
  engine: ['data-access'],
  exception: ['common'],
  guard: ['feature'],
  handler: ['feature'],
  interceptor: ['domain-logic'],
  redirect: ['domain-logic'],
  state: ['data-access'],
  'state.service': ['domain-logic'],
  'state.type': ['common'],
  store: ['data-access'],
  util: ['utils']
};

const docs: TSESLint.RuleMetaDataDocs = {
  description: 'Require a file kind, such as `.guard` or `.util`, to sit in its layer folder'
};

const messages: Record<MessageIds, string> = {
  misplacedFileKind: "A '.{{ kind }}' file belongs in {{ expected }}, not in '{{ actual }}/'."
};

const layerItems: JSONSchema.JSONSchema4 = { type: 'string', enum: LAYERS };

const layersSchema: JSONSchema.JSONSchema4 = { type: 'array', items: layerItems, uniqueItems: true };

const kindsSchema: JSONSchema.JSONSchema4 = {
  type: 'object',
  additionalProperties: layersSchema,
  description:
    'The layer folders of each file kind. A kind is the part of the file name between its first dot and the extension. Entries are added to the default map or replace one of its entries. An empty list turns a kind off.'
};

const properties: Record<string, JSONSchema.JSONSchema4> = { kinds: kindsSchema };

const optionsSchema: JSONSchema.JSONSchema4 = { type: 'object', properties, additionalProperties: false };

const schema: JSONSchema.JSONSchema4[] = [optionsSchema];

const defaultOptions: Options = [{ kinds }];

export const meta: ESLintUtils.NamedCreateRuleMeta<MessageIds, unknown, Options> = {
  type: 'problem',
  docs,
  schema,
  defaultOptions,
  messages
};
