import { TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import type { FunctionNode } from '../common/no-public-writable-signal.type.ts';

/** An overload or an abstract method has no body. */
export const isFunction = (node: TSESTree.Node): node is FunctionNode => {
  return (
    node.type === TSESTree.AST_NODE_TYPES.ArrowFunctionExpression ||
    node.type === TSESTree.AST_NODE_TYPES.FunctionExpression ||
    node.type === TSESTree.AST_NODE_TYPES.TSEmptyBodyFunctionExpression
  );
};

/** A `return` inside one of these belongs to another function. */
const OWN_RETURNS: ReadonlySet<TSESTree.AST_NODE_TYPES> = new Set([
  TSESTree.AST_NODE_TYPES.ArrowFunctionExpression,
  TSESTree.AST_NODE_TYPES.ClassDeclaration,
  TSESTree.AST_NODE_TYPES.ClassExpression,
  TSESTree.AST_NODE_TYPES.FunctionDeclaration,
  TSESTree.AST_NODE_TYPES.FunctionExpression
]);

const isNode = (value: unknown): value is TSESTree.Node => {
  return typeof value === 'object' && value !== null && 'type' in value;
};

const childrenOf = (node: TSESTree.Node, visitorKeys: TSESLint.SourceCode.VisitorKeys): TSESTree.Node[] => {
  const keys = visitorKeys[node.type] ?? [];
  const entries = Object.entries(node);
  const fields = new Map<string, unknown>(entries);
  const children = keys.flatMap((key) => fields.get(key));

  return children.filter(isNode);
};

const returnedBelow = (node: TSESTree.Node, visitorKeys: TSESLint.SourceCode.VisitorKeys): TSESTree.Node[] => {
  const hasOwnReturns = OWN_RETURNS.has(node.type);

  if (hasOwnReturns) return [];

  const children = childrenOf(node, visitorKeys);

  if (node.type === TSESTree.AST_NODE_TYPES.ReturnStatement) return children;

  return children.flatMap((child) => returnedBelow(child, visitorKeys));
};

/** The values that a function returns. An overload or an abstract method has no body and returns none. */
export const returnedValues = ({ body }: FunctionNode, visitorKeys: TSESLint.SourceCode.VisitorKeys): TSESTree.Node[] => {
  if (!body) return [];

  if (body.type !== TSESTree.AST_NODE_TYPES.BlockStatement) return [body];

  return returnedBelow(body, visitorKeys);
};
