import type { TSESLint, TSESTree } from '@typescript-eslint/utils';

const NEXT_LINE = /(?:eslint|oxlint)-disable-next-line|@ts-(?:expect-error|ignore)/u;
const SAME_LINE = /(?:eslint|oxlint)-disable-line/u;

/** The lines that a comment such as `// @ts-expect-error` applies to. Any other comment applies to none. */
const linesOf = (comment: TSESTree.Comment, sourceCode: TSESLint.SourceCode): number[] => {
  const isSameLine = SAME_LINE.test(comment.value);

  if (isSameLine) return [comment.loc.start.line];

  const isNextLine = NEXT_LINE.test(comment.value);

  if (!isNextLine) return [];

  const nextLine = comment.loc.end.line + 1;
  // TypeScript skips empty lines and other comments.
  const nextToken = sourceCode.getTokenAfter(comment);
  const nextCodeLine = nextToken?.loc.start.line ?? nextLine;

  return [nextLine, nextCodeLine];
};

/** Whether a comment such as `// @ts-expect-error` applies to the first or last line of one of the nodes. */
export const hasLineDirective = (nodes: TSESTree.Node[], sourceCode: TSESLint.SourceCode): boolean => {
  const edgeLines = nodes.flatMap(({ loc }) => [loc.start.line, loc.end.line]);
  const comments = sourceCode.getAllComments();
  const appliesToEdgeLine = (comment: TSESTree.Comment): boolean => {
    const lines = linesOf(comment, sourceCode);

    return lines.some((line) => edgeLines.includes(line));
  };

  return comments.some(appliesToEdgeLine);
};
