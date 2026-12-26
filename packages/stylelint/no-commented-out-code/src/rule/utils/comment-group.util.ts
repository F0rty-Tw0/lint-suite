import type { Comment, Root } from 'postcss';

type CommentGroup = [Comment, ...Comment[]];

const DOC_OR_LICENSE = /^\/\*[*!]/;
const DIRECTIVE = /^(stylelint|prettier|#(end)?region)\b/;
const LINE_DECORATION = /^\s*\*\s?/gm;

const isInline = (comment: Comment): boolean => 'inline' in comment.raws && comment.raws['inline'] === true;

const isCandidate = (comment: Comment): boolean => {
  const { text } = comment;
  const isDirective = DIRECTIVE.test(text);
  const isInlineComment = isInline(comment);

  if (isDirective) return false;

  if (isInlineComment) return !text.startsWith('/');

  const source = comment.toString();

  return !DOC_OR_LICENSE.test(source);
};

/** `false` for a comment behind code on its line. It often shows the old value, which is a note and not old code. */
const isOnOwnLine = (comment: Comment): boolean => {
  const before = comment.raws.before ?? '';
  const isFirst = comment.prev() === undefined && comment.parent?.type === 'root';

  return isFirst || before.includes('\n');
};

const isNextLine = (previous: Comment | undefined, comment: Comment): boolean => {
  if (previous === undefined) return false;

  const isNeighbour = comment.prev() === previous;
  const isBothInline = isInline(previous) && isInline(comment);
  const lineBreaks = comment.raws.before?.split('\n').length ?? 0;

  return isNeighbour && isBothInline && lineBreaks === 2;
};

export const textOf = (group: Comment[]): string => {
  const texts = group.map((comment) => {
    const isInlineComment = isInline(comment);

    if (isInlineComment) return comment.text;

    return comment.text.replaceAll(LINE_DECORATION, '');
  });

  const text = texts.join('\n');

  return text.trim();
};

/** The comments that may hold code, with `//` comments on neighbouring lines in one group. */
export const commentGroups = (root: Root): CommentGroup[] => {
  const groups: CommentGroup[] = [];

  root.walkComments((comment) => {
    const isPossibleCode = isCandidate(comment);
    const isAlone = isOnOwnLine(comment);

    if (!isPossibleCode || !isAlone) return;

    const group = groups.at(-1);
    const previous = group?.at(-1);
    const isContinued = isNextLine(previous, comment);

    if (isContinued) group?.push(comment);
    else groups.push([comment]);
  });

  return groups;
};
