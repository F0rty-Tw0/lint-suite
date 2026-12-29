import type { TSESLint, TSESTree } from '@typescript-eslint/utils';

import type { CommentedText } from '../common/no-commented-out-code.type.ts';

const COMMENT_START = '<!--';
const MARKUP_START = /^(<[a-z]|@(if|for|switch|defer)\b[^{}]*\{)/i;
const MARKUP_END = /[>}]$/;
const TAG = /<(\/?)([a-z][^\s/>]*)((?:"[^"]*"|'[^']*'|[^"'>])*)>/gi;
const WORD = /[a-z]/i;
const VOID_ELEMENTS = ['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'];

/** Tells `<p>Orders</p>` from `<main> is rendered by <app-shell>`, whose tags stay open. */
const isBalanced = (text: string): boolean => {
  const open: string[] = [];

  for (const [, slash, name = '', attributes = ''] of text.matchAll(TAG)) {
    const isClosing = slash === '/';
    const hasSlashAtEnd = attributes.endsWith('/');
    const isVoid = VOID_ELEMENTS.includes(name);
    const isAlone = hasSlashAtEnd || isVoid;

    if (!isClosing && !isAlone) open.push(name);

    if (!isClosing) continue;

    const opened = open.pop();

    if (opened !== name) return false;
  }

  return open.length === 0;
};

/** The text of `text` that is in no element: ` is replaced by ` in `<order-list/> is replaced by <order-table/>`. */
const textBetween = (text: string): string => {
  const parts: string[] = [];
  let depth = 0;
  let end = 0;

  for (const { 0: tag, 1: slash, 2: name = '', 3: attributes = '', index } of text.matchAll(TAG)) {
    const isClosing = slash === '/';
    const hasSlashAtEnd = attributes.endsWith('/');
    const isVoid = VOID_ELEMENTS.includes(name);
    const isAlone = hasSlashAtEnd || isVoid;

    if (depth === 0) parts.push(text.slice(end, index));

    if (isClosing) depth -= 1;
    else if (!isAlone) depth += 1;

    end = index + tag.length;
  }

  return parts.join('');
};

/** Words about tags without attributes: `<br>`, or `<order-list/> is replaced by <order-table/>`. */
const isAboutTags = (text: string): boolean => {
  const isTagFirst = text.startsWith('<');

  if (!isTagFirst) return false;

  const tags = Array.from(text.matchAll(TAG));
  const hasAttributes = tags.some(([, , , attributes = '']) => WORD.test(attributes));

  if (hasAttributes) return false;

  const [first] = tags;
  const isOneVoidTag = tags.length === 1 && VOID_ELEMENTS.includes(first?.[2] ?? '');

  return isOneVoidTag || WORD.test(textBetween(text));
};

export const isMarkup = (text: string): boolean => {
  const hasMarkupEnds = MARKUP_START.test(text) && MARKUP_END.test(text);

  return hasMarkupEnds && isBalanced(text) && !isAboutTags(text);
};

const toCommentedText = ({ value, loc }: TSESTree.Comment): CommentedText => {
  const commented: CommentedText = { text: value.trim(), loc };

  return commented;
};

/** The HTML comments of an Angular template. Its parser also lists the comments inside expressions and tags. */
export const commentedMarkup = (sourceCode: Readonly<TSESLint.SourceCode>): CommentedText[] => {
  const allComments = sourceCode.getAllComments();
  const comments = allComments.filter((comment) => sourceCode.text.startsWith(COMMENT_START, comment.range[0]));

  return comments.map(toCommentedText);
};
