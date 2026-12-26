import { TSESTree } from '@typescript-eslint/utils';

const { AST_NODE_TYPES } = TSESTree;

/** Whether `node` is the operand of a `typeof` in a type position, such as `typeof process.env`. */
export const isInTypeQuery = (node: TSESTree.Node): boolean => {
  const { parent } = node;

  if (parent === undefined) return false;

  if (parent.type === AST_NODE_TYPES.TSTypeQuery) return true;

  if (parent.type !== AST_NODE_TYPES.TSQualifiedName) return false;

  const inTypeQuery = isInTypeQuery(parent);

  return inTypeQuery;
};
