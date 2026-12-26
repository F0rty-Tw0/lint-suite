import { TSESTree } from '@typescript-eslint/utils';

type TypeWrapper = TSESTree.TSTypeAssertion | TSESTree.TSAsExpression | TSESTree.TSNonNullExpression | TSESTree.TSSatisfiesExpression;

const isTypeWrapper = (node: TSESTree.Node): node is TypeWrapper => {
  return (
    node.type === TSESTree.AST_NODE_TYPES.TSAsExpression ||
    node.type === TSESTree.AST_NODE_TYPES.TSSatisfiesExpression ||
    node.type === TSESTree.AST_NODE_TYPES.TSNonNullExpression ||
    node.type === TSESTree.AST_NODE_TYPES.TSTypeAssertion
  );
};

/** The value in `value as T`, `<T>value`, `value satisfies T` or `value!`. */
export const withoutTypeWrapper = (node: TSESTree.Node): TSESTree.Node => {
  if (!isTypeWrapper(node)) return node;

  return withoutTypeWrapper(node.expression);
};
