import type { TSESLint, TSESTree } from '@typescript-eslint/utils';

/** One step of the way from an expression up to its statement. */
export type HoistStep = {
  readonly node: TSESTree.Node;
  readonly parent: TSESTree.Node;
};

export type HoistRequest = {
  /** The expression that becomes the value of the constant. */
  readonly node: TSESTree.Node;
  /** The name of the constant. */
  readonly name: string;
  readonly sourceCode: TSESLint.SourceCode;
  /** Hoist also a call that the statement can skip, such as `load()` in `ready && load()`. */
  readonly includesSkippedCalls?: boolean;
};
