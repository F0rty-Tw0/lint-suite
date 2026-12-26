import type { TSESLint, TSESTree } from '@typescript-eslint/utils';

export type Constant = {
  readonly variable: TSESLint.Scope.Variable;
  readonly value: TSESTree.Expression;
};
