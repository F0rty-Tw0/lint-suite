import type { TSESLint, TSESTree } from '@typescript-eslint/utils';

const MAX_LENGTH = 80;

/** The code of `node` for a lint message: `…` when it spans lines or is longer than 80 characters. */
export const shortCode = (node: TSESTree.Node, sourceCode: TSESLint.SourceCode): string => {
  const code = sourceCode.getText(node);
  const isOneLine = node.loc.start.line === node.loc.end.line;
  const isShort = isOneLine && code.length <= MAX_LENGTH;

  return isShort ? code : '…';
};
