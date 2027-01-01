import type { TSESLint, TSESTree } from '@typescript-eslint/utils';

export type MarkedNode = {
  readonly node: TSESTree.Node;
  readonly sourceCode: TSESLint.SourceCode;
};

export type FixOf = (marked: MarkedNode) => TSESLint.ReportFixFunction | null;
