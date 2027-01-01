import type { TSESLint, TSESTree } from '@typescript-eslint/utils';

/** The range of the expression with every pair of parentheses around it. */
export const wrappingRange = (expression: TSESTree.Expression, sourceCode: TSESLint.SourceCode): Readonly<TSESTree.Range> => {
  let before = sourceCode.getTokenBefore(expression);
  let after = sourceCode.getTokenAfter(expression);
  let range: Readonly<TSESTree.Range> = expression.range;

  while (before?.value === '(' && after?.value === ')') {
    range = [before.range[0], after.range[1]];
    before = sourceCode.getTokenBefore(before);
    after = sourceCode.getTokenAfter(after);
  }

  return range;
};

const isWithin = (inner: Readonly<TSESTree.Range>, outer: Readonly<TSESTree.Range>): boolean => {
  return inner[0] >= outer[0] && inner[1] <= outer[1];
};

/** Whether `range` holds a comment outside the expression. A fix that keeps only the expression would drop it. */
export const losesComment = (
  expression: TSESTree.Expression,
  range: Readonly<TSESTree.Range>,
  sourceCode: TSESLint.SourceCode
): boolean => {
  const comments = sourceCode.getAllComments();

  return comments.some((comment) => isWithin(comment.range, range) && !isWithin(comment.range, expression.range));
};
