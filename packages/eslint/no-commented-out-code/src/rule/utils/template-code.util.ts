import type { TSESLint } from '@typescript-eslint/utils';

import type { CommentedText } from '../common/no-commented-out-code.type.ts';

const COMMENT_START = '<!--';
const MARKUP_START = /^(<[a-z]|@(if|for|switch|defer)\b[^{}]*\{)/i;
const MARKUP_END = /[>}]$/;
const TAG = /<(\/?)([a-z][^\s/>]*)((?:"[^"]*"|'[^']*'|[^"'>])*)>/gi;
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

export const isMarkup = (text: string): boolean => {
  return MARKUP_START.test(text) && MARKUP_END.test(text) && isBalanced(text);
};

/** The HTML comments of an Angular template. Its parser also lists the comments inside expressions and tags. */
export const commentedMarkup = (sourceCode: Readonly<TSESLint.SourceCode>): CommentedText[] => {
  const allComments = sourceCode.getAllComments();
  const comments = allComments.filter((comment) => sourceCode.text.startsWith(COMMENT_START, comment.range[0]));

  return comments.map(({ value, loc }) => {
    const commented: CommentedText = { text: value.trim(), loc };

    return commented;
  });
};
