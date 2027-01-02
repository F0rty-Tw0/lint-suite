import { all as knownProperties } from 'known-css-properties';
import type { AtRule, ChildNode, Declaration } from 'postcss';
import { parse } from 'postcss-scss';

const CODE_END = /[;}]$/;
/** `--gap`, `$gap`, `-webkit-mask` and `margin-#{$side}`. */
const OTHER_PROPERTY = /^(--[\w-]+|\$[\w-]+|-[a-z]+(-[a-z]+)+|[\w-]*#\{.+\}[\w-]*)$/;
const HYPHENATED_PROPERTIES = new Set(knownProperties.filter((name) => name.includes('-')));
const QUOTED_OR_NESTED = /"[^"]*"|'[^']*'|\([^()]*\)/g;
// None of these is a value of a CSS property, so `top: see the header;` is a sentence.
const SENTENCE_WORDS = [
  'and',
  'are',
  'be',
  'because',
  'does',
  'is',
  'it',
  'must',
  'not',
  'see',
  'should',
  'than',
  'that',
  'the',
  'this',
  'was',
  'when',
  'with'
];
const WORDS = /(^|\s)[a-z]+\s+[.#&]?[a-z]+\s+[a-z]+(\s|$)/i;
// A single word before a colon can be a label, as in `note: keep this;`, so only real properties count.
const PROPERTIES = [
  'all',
  'animation',
  'appearance',
  'background',
  'border',
  'bottom',
  'clear',
  'clip',
  'color',
  'columns',
  'contain',
  'container',
  'content',
  'cursor',
  'direction',
  'display',
  'fill',
  'filter',
  'flex',
  'float',
  'font',
  'gap',
  'grid',
  'height',
  'hyphens',
  'inset',
  'isolation',
  'left',
  'margin',
  'mask',
  'offset',
  'opacity',
  'order',
  'orphans',
  'outline',
  'overflow',
  'padding',
  'page',
  'perspective',
  'position',
  'quotes',
  'resize',
  'right',
  'rotate',
  'scale',
  'src',
  'stroke',
  'top',
  'transform',
  'transition',
  'translate',
  'visibility',
  'widows',
  'width',
  'zoom'
];
const AT_RULES = [
  'at-root',
  'container',
  'each',
  'else',
  'extend',
  'font-face',
  'for',
  'forward',
  'function',
  'if',
  'import',
  'include',
  'keyframes',
  'layer',
  'media',
  'mixin',
  'property',
  'return',
  'supports',
  'use',
  'while'
];

const parsedNodes = (code: string): ChildNode[] => {
  try {
    const { nodes } = parse(code);

    return nodes;
  } catch {
    return [];
  }
};

const isSentence = (value: string): boolean => {
  const bare = value.replaceAll(QUOTED_OR_NESTED, ' ');
  const words = bare.toLowerCase().split(/[\s,]+/);

  return words.some((word) => SENTENCE_WORDS.includes(word));
};

const isCodeDeclaration = ({ prop, value }: Declaration): boolean => {
  const isKnown = PROPERTIES.includes(prop) || HYPHENATED_PROPERTIES.has(prop);
  const isProperty = isKnown || OTHER_PROPERTY.test(prop);

  return isProperty && value !== '' && !isSentence(value);
};

const isCodeAtRule = ({ name, params, nodes }: AtRule): boolean => {
  const isKnown = AT_RULES.includes(name);
  const hasBody = nodes !== undefined && nodes.length > 0;
  const hasContent = params !== '' || hasBody;

  return isKnown && hasContent;
};

/** `the .order { } block` has no content, and three words in a row are no selector. */
const isCodeNode = (node: ChildNode): boolean => {
  if (node.type === 'decl') return isCodeDeclaration(node);

  if (node.type === 'atrule') return isCodeAtRule(node);

  if (node.type === 'comment') return false;

  const { selector, nodes } = node;
  const isWords = WORDS.test(selector);
  const hasCode = nodes.some(isCodeNode);

  return selector !== '' && !isWords && hasCode;
};

export const isStylesheetCode = (text: string): boolean => {
  const hasCodeEnd = CODE_END.test(text);

  if (!hasCodeEnd) return false;

  const nodes = parsedNodes(text);

  return nodes.some(isCodeNode);
};
