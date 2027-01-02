import type { ESLintUtils, TSESLint } from '@typescript-eslint/utils';

import type { MessageIds, Options } from './no-component-tag-query.type.ts';

export const SELECTOR_METHODS = ['querySelector', 'querySelectorAll', 'closest', 'matches'];

/** Its argument is a tag, not a selector. */
export const TAG_METHOD = 'getElementsByTagName';

/** Names of SVG and MathML with a hyphen. HTML forbids them for custom elements. */
export const RESERVED_TAGS = [
  'annotation-xml',
  'color-profile',
  'font-face',
  'font-face-src',
  'font-face-uri',
  'font-face-format',
  'font-face-name',
  'missing-glyph'
];

/** Pseudo-classes whose argument is a selector. In the others a word is no tag: `:lang(da-dk)`, `:nth-child(n-1)`. */
export const SELECTOR_PSEUDOS = [':has', ':not', ':is', ':where'];

const docs: TSESLint.RuleMetaDataDocs = {
  description: 'Disallow finding another component in the DOM by its tag'
};

const messages: Record<MessageIds, string> = {
  componentTagQuery:
    "'{{ tag }}' is the tag of a component, and this query breaks without an error when the component changes. Reach it with viewChild(), an input or output, or a method on a shared service."
};

export const meta: ESLintUtils.NamedCreateRuleMeta<MessageIds, unknown, Options> = {
  type: 'problem',
  docs,
  schema: [],
  defaultOptions: [],
  messages
};
