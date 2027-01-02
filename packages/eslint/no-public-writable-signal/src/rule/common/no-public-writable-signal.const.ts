import type { ESLintUtils, TSESLint } from '@typescript-eslint/utils';

import type { MessageIds, Options, PackageNames } from './no-public-writable-signal.type.ts';

const CORE = '@angular/core';
const HTTP = '@angular/common/http';

/** Functions that make something whose value can be set from outside. */
export const WRITABLE_CALLS: PackageNames = new Map([
  [CORE, ['signal', 'linkedSignal', 'resource']],
  ['@angular/core/rxjs-interop', ['rxResource']],
  [HTTP, ['httpResource']]
]);

export const WRITABLE_TYPES: PackageNames = new Map([
  [CORE, ['WritableSignal', 'WritableResource', 'ResourceRef']],
  [HTTP, ['HttpResourceRef']]
]);

export const READONLY_TYPES: PackageNames = new Map([[CORE, ['Signal', 'Resource']]]);

export const SERVICE_DECORATORS: PackageNames = new Map([[CORE, ['Service', 'Injectable']]]);

/** A class with one of these is no service, although it may be `@Injectable()` too. */
export const TEMPLATE_DECORATORS: PackageNames = new Map([[CORE, ['Component', 'Directive', 'Pipe']]]);

const docs: TSESLint.RuleMetaDataDocs = {
  description: 'Disallow a public writable signal in an Angular service'
};

const messages: Record<MessageIds, string> = {
  publicWritableSignal:
    "'{{name}}' lets everyone who injects this service write its state. Make it private, give the outside its `asReadonly()`, and write it through a method of the service."
};

export const meta: ESLintUtils.NamedCreateRuleMeta<MessageIds, unknown, Options> = {
  type: 'problem',
  docs,
  schema: [],
  defaultOptions: [],
  messages
};
