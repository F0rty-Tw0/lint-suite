import {
  hasUnknownPart,
  isBoundaryNode,
  parseSelector
} from '@lint-suite/rule-internals/selector-classes.ts';
import type { Node } from 'postcss-selector-parser';

const PLACEHOLDER = /(?<!\\)%/u;
const ROOT_PSEUDOS = [':host', ':host-context', ':root'];
const NAME_TYPES = ['tag', 'universal', 'id'];

const splitCompounds = (nodes: Node[]): Node[][] => {
  let current: Node[] = [];
  const compounds = [current];

  for (const node of nodes) {
    const isBoundary = isBoundaryNode(node);

    if (isBoundary) break;

    if (node.type === 'combinator') {
      current = [];
      compounds.push(current);
      continue;
    }

    if (node.type !== 'comment') current.push(node);
  }

  return compounds;
};

const isUnknownNode = (node: Node): boolean => {
  if (node.type === 'pseudo') return hasUnknownPart(node.value);

  const text = node.toString();

  if (node.type === 'attribute') return hasUnknownPart(text);

  return hasUnknownPart(text) || PLACEHOLDER.test(text);
};

const isRootNode = (node: Node): boolean => {
  return node.type === 'pseudo' && ROOT_PSEUDOS.includes(node.value);
};

const isFailing = (
  compound: Node[],
  isAllowedClass: (name: string) => boolean
): boolean => {
  const isUnknown = compound.some(isUnknownNode);

  if (isUnknown) return false;

  const hasName = compound.some((node) => NAME_TYPES.includes(node.type));

  if (hasName) return true;

  const classes = compound.filter((node) => node.type === 'class');

  if (classes.length > 0) {
    return classes.some((node) => !isAllowedClass(node.value));
  }

  const hasRoot = compound.some(isRootNode);

  if (hasRoot) return false;

  return compound.some((node) => node.type === 'attribute');
};

/** Names a compound by its text without pseudo-classes and pseudo-elements. */
export const compoundName = (compound: Node[]): string => {
  const named = compound.filter((node) => node.type !== 'pseudo');
  const texts = named.map((node) => node.toString().trim());

  return texts.join('');
};

/** Splits a selector into the parts between combinators, up to the first deep one. */
export const selectorCompounds = (selector: string): Node[][] => {
  const root = parseSelector(selector);

  if (root === null) return [];

  return root.nodes.flatMap((each) => splitCompounds(each.nodes));
};

export const failingCompounds = (
  selector: string,
  isAllowedClass: (name: string) => boolean
): string[] => {
  const compounds = selectorCompounds(selector);
  const failing = compounds.filter((each) => isFailing(each, isAllowedClass));

  return failing.map(compoundName);
};
