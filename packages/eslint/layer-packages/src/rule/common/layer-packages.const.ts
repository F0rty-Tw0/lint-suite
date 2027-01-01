import { LAYERS } from '@lint-suite/rule-internals/common/boundaries.const.ts';
import type { ESLintUtils, JSONSchema, TSESLint } from '@typescript-eslint/utils';

import type { MessageIds, Options, PackageEntry, PackageTable } from './layer-packages.type.ts';

const SCREEN_LAYERS = ['feature', 'domain-logic'];

const HAND_OVER =
  "Use it in 'feature/' or 'domain-logic/' and hand the value over: with an input and an output in 'ui/', with a parameter elsewhere.";

const routerEntry: PackageEntry = { names: ['Router'], layers: SCREEN_LAYERS, message: HAND_OVER };

const activatedRouteEntry: PackageEntry = {
  names: ['ActivatedRoute'],
  layers: ['feature'],
  message: "Read the route in 'feature/' and hand its values over: as an input of a component or as a parameter of a method."
};

const locationEntry: PackageEntry = { names: ['Location'], layers: SCREEN_LAYERS, message: HAND_OVER };
const pageHeadEntry: PackageEntry = { names: ['Title', 'Meta'], layers: SCREEN_LAYERS, message: HAND_OVER };
const serviceWorkerEntry: PackageEntry = { names: ['SwUpdate', 'SwPush'], layers: SCREEN_LAYERS, message: HAND_OVER };

const translationEntry: PackageEntry = {
  names: ['TranslocoService', 'translate', 'translateObject', 'translateSignal', 'translateObjectSignal'],
  layers: SCREEN_LAYERS,
  message: "Translate in the template with the transloco pipe or directive, or return the key and let 'feature/' translate it."
};

const actionsEntry: PackageEntry = {
  names: ['Actions'],
  layers: ['feature', 'domain-logic', 'data-access'],
  message: "Listen to the actions in 'domain-logic/' and hand the result over, in 'ui/' as an input."
};

const storeEntry: PackageEntry = {
  names: ['Store', 'Select', 'select', 'dispatch', 'createSelectMap', 'createDispatchMap'],
  files: ['**/*.state.service.ts'],
  message: 'Select and dispatch in a state service, and inject that service here.'
};

const requestEntry: PackageEntry = {
  names: ['FastifyRequest', 'FastifyReply'],
  layers: ['feature'],
  message: "Read the request in the handler in 'feature/' and pass its values on. Return a result and let the handler reply."
};

const packages: PackageTable = {
  '@angular/common': [locationEntry],
  '@angular/platform-browser': [pageHeadEntry],
  '@angular/router': [routerEntry, activatedRouteEntry],
  '@angular/service-worker': [serviceWorkerEntry],
  '@jsverse/transloco': [translationEntry],
  '@ngxs/store': [actionsEntry, storeEntry],
  fastify: [requestEntry]
};

const docs: TSESLint.RuleMetaDataDocs = {
  description: 'Restrict the layer folders and files that may import a name of an npm package'
};

const messages: Record<MessageIds, string> = {
  misplacedImport: "'{{ name }}' of '{{ source }}' is allowed only {{ places }}.{{ advice }}",
  misplacedPackage:
    "This passes on all of '{{ source }}', also {{ names }}, which this file may not import. Export by name what it may import."
};

const nameItems: JSONSchema.JSONSchema4 = { type: 'string' };
const layerItems: JSONSchema.JSONSchema4 = { type: 'string', enum: LAYERS };

const namesSchema: JSONSchema.JSONSchema4 = {
  type: 'array',
  items: nameItems,
  minItems: 1,
  uniqueItems: true,
  description: 'The exported names of the package. `default` is its default export.'
};

const layersSchema: JSONSchema.JSONSchema4 = {
  type: 'array',
  items: layerItems,
  uniqueItems: true,
  description:
    'The layer folders that may import the names. An empty list forbids them in every layer folder. A file in no layer folder is free.'
};

const filesSchema: JSONSchema.JSONSchema4 = {
  type: 'array',
  items: nameItems,
  minItems: 1,
  uniqueItems: true,
  description: 'Globs, below the workspace root, of the only files that may import the names. They also bind files in no layer folder.'
};

const messageSchema: JSONSchema.JSONSchema4 = { type: 'string', description: 'What to do instead. It is added to the report.' };

const entryProperties: Record<string, JSONSchema.JSONSchema4> = {
  names: namesSchema,
  layers: layersSchema,
  files: filesSchema,
  message: messageSchema
};

const withLayers: JSONSchema.JSONSchema4 = { type: 'object', required: ['names', 'layers'] };
const withFiles: JSONSchema.JSONSchema4 = { type: 'object', required: ['names', 'files'] };

const entrySchema: JSONSchema.JSONSchema4 = {
  type: 'object',
  properties: entryProperties,
  anyOf: [withLayers, withFiles],
  additionalProperties: false
};

const entriesSchema: JSONSchema.JSONSchema4 = { type: 'array', items: entrySchema };

const packagesSchema: JSONSchema.JSONSchema4 = {
  type: 'object',
  additionalProperties: entriesSchema,
  description:
    'The restricted names of each package. A package is added to the default table or replaces its entry there. An empty list turns a package off.'
};

const properties: Record<string, JSONSchema.JSONSchema4> = { packages: packagesSchema };

const optionsSchema: JSONSchema.JSONSchema4 = { type: 'object', properties, additionalProperties: false };

const schema: JSONSchema.JSONSchema4[] = [optionsSchema];

const defaultOptions: Options = [{ packages }];

export const meta: ESLintUtils.NamedCreateRuleMeta<MessageIds, unknown, Options> = {
  type: 'problem',
  docs,
  schema,
  defaultOptions,
  messages
};
