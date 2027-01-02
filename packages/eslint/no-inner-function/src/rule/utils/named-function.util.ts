import { TSESTree } from '@typescript-eslint/utils';

import type { FunctionNode, NamedFunction } from '../common/no-inner-function.type.ts';

export const isFunctionNode = (node: TSESTree.Node): node is FunctionNode => {
  const { type } = node;
  const isArrow = type === TSESTree.AST_NODE_TYPES.ArrowFunctionExpression;

  return isArrow || type === TSESTree.AST_NODE_TYPES.FunctionDeclaration || type === TSESTree.AST_NODE_TYPES.FunctionExpression;
};

/** Whether a function, a method or a callback stands around `node`. */
export const isInsideFunction = (node: TSESTree.Node): boolean => {
  let parent = node.parent;

  while (parent && !isFunctionNode(parent)) parent = parent.parent;

  // ESLint gives the program `null` as its parent.
  return Boolean(parent);
};

/** The function with its name, for a declaration and for the plain initial value of a variable. */
export const namedFunctionOf = (node: FunctionNode): NamedFunction | undefined => {
  const { parent } = node;
  const isDeclaration = node.type === TSESTree.AST_NODE_TYPES.FunctionDeclaration;
  const holder = isDeclaration ? node : parent;
  const isNamed = isDeclaration || holder.type === TSESTree.AST_NODE_TYPES.VariableDeclarator;

  if (!isNamed || !('id' in holder)) return undefined;

  const { id } = holder;

  if (id?.type !== TSESTree.AST_NODE_TYPES.Identifier) return undefined;

  const named: NamedFunction = { node, id };

  return named;
};
