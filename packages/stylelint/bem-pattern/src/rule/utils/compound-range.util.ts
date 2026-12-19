import type { Rule } from 'postcss';
import type { Node } from 'postcss-selector-parser';

import { compoundName, selectorCompounds } from './selector-compounds.util.ts';

type TextRange = {
  readonly index: number;
  readonly endIndex: number;
};

const INTERPOLATION = /#\{[^}]*\}/gu;
const COMMENT_OR_STRING =
  /\/\*[^]*?\*\/|"(?:\\[^]|[^"\\])*"|'(?:\\[^]|[^'\\])*'|\/\/[^\r\n]*/gu;

const writtenSelector = (rule: Rule): string => {
  const { selector } = rule.raws;

  if (selector === undefined) return rule.selector;

  // postcss-scss rewrites `//` comments in `raw` and keeps the source text in `scss`.
  if ('scss' in selector && typeof selector.scss === 'string') {
    return selector.scss;
  }

  return selector.raw;
};

const blankLineComment = (text: string): string => {
  const isLineComment = text.startsWith('//');

  if (!isLineComment) return text;

  return ' '.repeat(text.length);
};

// The selector parser cannot read these, and replacements of equal length keep every index.
const parseableSelector = (selector: string): string => {
  const plain = selector.replace(INTERPOLATION, (text) => {
    return 'x'.repeat(text.length);
  });

  return plain.replace(COMMENT_OR_STRING, blankLineComment);
};

const nodeStart = (selector: string, node: Node): number => {
  const text = node.toString().trim();

  // The index of `ns|tag` is the one of `tag`.
  return selector.lastIndexOf(text, node.sourceIndex);
};

/** Finds a compound by its name in the source text of a rule; the whole selector when nesting adds a part of it. */
export const compoundRange = (rule: Rule, name: string): TextRange => {
  const selector = parseableSelector(writtenSelector(rule));
  const whole: TextRange = { index: 0, endIndex: selector.length };
  const compounds = selectorCompounds(selector);
  const written = compounds.find((each) => compoundName(each) === name) ?? [];
  const named = written.filter((node) => node.type !== 'pseudo');
  const first = named.at(0);
  const last = named.at(-1);

  if (first === undefined || last === undefined) return whole;

  const index = nodeStart(selector, first);
  const lastIndex = nodeStart(selector, last);
  const isFound = index !== -1 && lastIndex !== -1;

  if (!isFound) return whole;

  const lastText = last.toString().trim();
  const endIndex = lastIndex + lastText.length;
  const range: TextRange = { index, endIndex };

  return range;
};
