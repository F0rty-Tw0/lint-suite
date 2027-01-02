import type { TSESLint, TSESTree } from '@typescript-eslint/utils';

export type InspectedCode = {
  /** All nodes, parents before their children. */
  readonly nodes: TSESTree.Node[];
  readonly sourceCode: Readonly<TSESLint.SourceCode>;
};
