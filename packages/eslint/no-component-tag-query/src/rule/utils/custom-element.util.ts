import { parseSelector } from '@lint-suite/rule-internals/selector-classes.ts';
import type { Node } from 'postcss-selector-parser';

import { RESERVED_TAGS, SELECTOR_PSEUDOS } from '../common/no-component-tag-query.const.ts';

const TAG_WITH_HYPHEN = /^[a-z][^\s-]*-/i;

/** Whether `tag` names a custom element, which every Angular component with a hyphen in its selector is. */
export const isCustomElement = (tag: string): boolean => {
  const hasHyphen = TAG_WITH_HYPHEN.test(tag);
  const isReserved = RESERVED_TAGS.includes(tag.toLowerCase());

  return hasHyphen && !isReserved;
};

const holdsNoTags = (node: Node): boolean => {
  return node.type === 'pseudo' && !SELECTOR_PSEUDOS.includes(node.value.toLowerCase());
};

const collectTags = (node: Node, tags: Set<string>): void => {
  if (node.type === 'tag') tags.add(node.value);

  const isSkipped = holdsNoTags(node);

  if (isSkipped || !('nodes' in node)) return;

  for (const child of node.nodes) collectTags(child, tags);
};

/** The custom elements that a selector names, each once. Empty for text that is no selector. */
export const customElementsIn = (selector: string): string[] => {
  const root = parseSelector(selector);
  const tags = new Set<string>();

  if (root) collectTags(root, tags);

  const names = [...tags];

  return names.filter(isCustomElement);
};
