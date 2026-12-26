import { ASTUtils, TSESTree } from '@typescript-eslint/utils';

/** `c` in `c`, `a.b.c`, `c()` and `a.b.c()`; `null` when there is no fixed name. */
export const lastNameOf = (node: TSESTree.Node): string | null => {
  if (node.type === TSESTree.AST_NODE_TYPES.Identifier) return node.name;

  if (node.type === TSESTree.AST_NODE_TYPES.CallExpression) return lastNameOf(node.callee);

  if (node.type === TSESTree.AST_NODE_TYPES.MemberExpression) return ASTUtils.getPropertyName(node);

  return null;
};
