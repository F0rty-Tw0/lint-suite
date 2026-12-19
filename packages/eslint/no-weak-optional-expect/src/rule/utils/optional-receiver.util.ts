import { TSESTree } from '@typescript-eslint/utils';

const innerOf = (node: TSESTree.Node): TSESTree.Node | null => {
  if (node.type === TSESTree.AST_NODE_TYPES.MemberExpression) return node.object;

  if (node.type === TSESTree.AST_NODE_TYPES.CallExpression) return node.callee;

  if (node.type === TSESTree.AST_NODE_TYPES.TSNonNullExpression) return node.expression;

  if (node.type === TSESTree.AST_NODE_TYPES.ChainExpression) return node.expression;

  return null;
};

const hasOptionalLink = (node: TSESTree.Node): boolean => {
  if (node.type === TSESTree.AST_NODE_TYPES.MemberExpression) return node.optional;

  return node.type === TSESTree.AST_NODE_TYPES.CallExpression && node.optional;
};

/** The node before the last `?.` of the chain: `a?.b` in `a?.b?.c.d`. */
export const optionalReceiverOf = (chain: TSESTree.ChainExpression): TSESTree.Node => {
  let node: TSESTree.Node = chain.expression;
  let inner = innerOf(node);

  while (inner !== null) {
    const isLastLink = hasOptionalLink(node);

    if (isLastLink) return inner;

    node = inner;
    inner = innerOf(node);
  }

  return node;
};

const hasPlainKey = (node: TSESTree.Node): boolean => {
  if (node.type !== TSESTree.AST_NODE_TYPES.MemberExpression) return true;

  const { computed, property } = node;

  if (!computed) return true;

  return property.type === TSESTree.AST_NODE_TYPES.Literal || property.type === TSESTree.AST_NODE_TYPES.Identifier;
};

/** Whether `assert(node)` narrows `node`: TypeScript narrows names and property paths, not the results of calls. */
export const isNarrowable = (node: TSESTree.Node): boolean => {
  const isName = node.type === TSESTree.AST_NODE_TYPES.Identifier || node.type === TSESTree.AST_NODE_TYPES.ThisExpression;

  if (isName) return true;

  if (node.type === TSESTree.AST_NODE_TYPES.CallExpression) return false;

  const isPlainPath = hasPlainKey(node);

  if (!isPlainPath) return false;

  const inner = innerOf(node);

  return inner !== null && isNarrowable(inner);
};
