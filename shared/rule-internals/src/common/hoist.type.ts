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

export type ConstHoister = (request: Omit<HoistRequest, 'sourceCode'>) => TSESLint.ReportFixFunction | null;

export type ConstantNames = {
  /** Whether a constant above the statement of `node` can have this name. */
  readonly isFree: (name: string, node: TSESTree.Node) => boolean;
  /** Keeps the name from every later constant in the same scope. */
  readonly give: (name: string, node: TSESTree.Node) => void;
};
