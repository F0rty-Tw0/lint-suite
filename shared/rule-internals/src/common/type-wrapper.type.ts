import type { TSESTree } from '@typescript-eslint/utils';

export type TypeWrapper =
  TSESTree.TSAsExpression | TSESTree.TSNonNullExpression | TSESTree.TSSatisfiesExpression | TSESTree.TSTypeAssertion;
