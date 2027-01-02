import { joinOpenGroups } from '@lint-suite/rule-internals/utils/open-groups.util.ts';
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

const isDirectlyBelow = (previous: Comment, comment: Comment): boolean => {
  const isNeighbour = comment.prev() === previous;

  return isNeighbour && isInline(previous) && isInline(comment);
};

const isNextLine = (previous: Comment | undefined, comment: Comment): boolean => {
  if (previous === undefined) return false;

  const linesBefore = comment.raws.before?.split('\n');
  const lineBreaks = linesBefore?.length ?? 0;

  return isDirectlyBelow(previous, comment) && lineBreaks === 2;
};

const undecoratedText = (comment: Comment): string => {
  const isInlineComment = isInline(comment);

  if (isInlineComment) return comment.text;

  return comment.text.replaceAll(LINE_DECORATION, '');
};

export const textOf = (group: Comment[]): string => {
  const texts = group.map(undecoratedText);
  const text = texts.join('\n');

  return text.trim();
};

/**
 * The comments that may hold code, with `//` comments on neighbouring lines in one group. An empty line ends a group,
 * unless a bracket is still open there.
 */
export const commentGroups = (root: Root): CommentGroup[] => {
  const groups: CommentGroup[] = [];
  const addToGroups = (comment: Comment): void => {
    const isPossibleCode = isCandidate(comment);
    const isAlone = isOnOwnLine(comment);

    if (!isPossibleCode || !isAlone) return;

    const group = groups.at(-1);
    const previous = group?.at(-1);
    const isContinued = isNextLine(previous, comment);

    if (isContinued) group?.push(comment);
    else groups.push([comment]);
  };

  root.walkComments(addToGroups);

  return joinOpenGroups(groups, textOf, (previous, [next]) => isDirectlyBelow(previous.at(-1) ?? previous[0], next));
};
