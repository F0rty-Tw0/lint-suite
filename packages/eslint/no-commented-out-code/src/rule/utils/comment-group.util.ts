import { TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import type { CommentedText } from '../common/no-commented-out-code.type.ts';

type SourceCode = Readonly<TSESLint.SourceCode>;

const DIRECTIVE = /^\s*(eslint|oxlint|prettier|tslint|biome|v8|c8|istanbul|globals?|exported|@ts-|#(end)?region)\b/;
const DOC_OR_LICENSE = /^[*!]/;
const TRIPLE_SLASH = '/';
const LINE_DECORATION = /^\s*\*\s?/gm;

const isOnOwnLine = (comment: TSESTree.Comment, sourceCode: SourceCode): boolean => {
  const { line, column } = comment.loc.start;
  const before = sourceCode.lines[line - 1]?.slice(0, column) ?? '';

  return before.trim() === '';
};

const isLine = (comment: TSESTree.Comment): boolean => comment.type === TSESTree.AST_TOKEN_TYPES.Line;

const isCandidate = (comment: TSESTree.Comment): boolean => {
  const { value } = comment;
  const isDirective = DIRECTIVE.test(value);
  const isLineComment = isLine(comment);

  if (isDirective) return false;

  if (isLineComment) return !value.startsWith(TRIPLE_SLASH);

  return !DOC_OR_LICENSE.test(value);
};

const isNextLine = (previous: TSESTree.Comment | undefined, comment: TSESTree.Comment): boolean => {
  if (previous === undefined) return false;

  const isBothLines = isLine(previous) && isLine(comment);

  return isBothLines && comment.loc.start.line === previous.loc.end.line + 1;
};

const textOf = (group: TSESTree.Comment[]): string => {
  const values = group.map((comment) => {
    const isLineComment = isLine(comment);

    if (isLineComment) return comment.value;

    return comment.value.replaceAll(LINE_DECORATION, '');
  });

  const text = values.join('\n');

  return text.trim();
};

/**
 * The comments that may hold code, with `//` comments on neighbouring lines joined to one text. A comment behind code
 * is left out: it often shows an equal call, as in `merge(a, b); // a.merge(b);`.
 */
export const commentedTexts = (sourceCode: SourceCode): CommentedText[] => {
  const groups: [TSESTree.Comment, ...TSESTree.Comment[]][] = [];
  const comments = sourceCode.getAllComments();
  const candidates = comments.filter((comment) => isCandidate(comment) && isOnOwnLine(comment, sourceCode));

  for (const comment of candidates) {
    const group = groups.at(-1);
    const isContinued = isNextLine(group?.at(-1), comment);

    if (isContinued) group?.push(comment);
    else groups.push([comment]);
  }

  return groups.map((group) => {
    const [first] = group;
    const last = group.at(-1) ?? first;
    const loc = { start: first.loc.start, end: last.loc.end };

    const commented: CommentedText = { text: textOf(group), loc };

    return commented;
  });
};
