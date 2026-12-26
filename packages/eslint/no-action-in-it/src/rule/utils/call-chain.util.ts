import { TSESTree } from '@typescript-eslint/utils';

type Wrapper =
  | TSESTree.ChainExpression
  | TSESTree.TSAsExpression
  | TSESTree.TSNonNullExpression
  | TSESTree.TSSatisfiesExpression
  | TSESTree.TSTypeAssertion;

const WRAPPER_TYPES = [
  TSESTree.AST_NODE_TYPES.ChainExpression,
  TSESTree.AST_NODE_TYPES.TSAsExpression,
  TSESTree.AST_NODE_TYPES.TSNonNullExpression,
  TSESTree.AST_NODE_TYPES.TSSatisfiesExpression,
  TSESTree.AST_NODE_TYPES.TSTypeAssertion
];

/** A node that only marks or types the expression inside it: `a?.b`, `a as B`, `a!`. */
export const isWrapper = (node: TSESTree.Node): node is Wrapper => {
  return WRAPPER_TYPES.some((type) => type === node.type);
};

/** The node one step closer to the start of a chain: `expect(a).not` for `expect(a).not.toBe`. */
export const innerOf = (node: TSESTree.Node): TSESTree.Node | null => {
  if (node.type === TSESTree.AST_NODE_TYPES.CallExpression) return node.callee;

  if (node.type === TSESTree.AST_NODE_TYPES.MemberExpression) return node.object;

  if (node.type === TSESTree.AST_NODE_TYPES.TaggedTemplateExpression) return node.tag;

  if (isWrapper(node)) return node.expression;

  return null;
};

export const nameOf = (node: TSESTree.Node): string | null => {
  if (node.type === TSESTree.AST_NODE_TYPES.Identifier) return node.name;

  if (node.type !== TSESTree.AST_NODE_TYPES.MemberExpression || node.computed) return null;

  return node.property.type === TSESTree.AST_NODE_TYPES.Identifier ? node.property.name : null;
};

/** The first node of a chain: the `expect` of `expect(a).not.toBe(1)`, the `await a` of `(await a).b`. */
export const rootOf = (node: TSESTree.Node): TSESTree.Node => {
  const inner = innerOf(node);

  if (inner === null) return node;

  return rootOf(inner);
};

export const isFunction = (node: TSESTree.Node): node is TSESTree.ArrowFunctionExpression | TSESTree.FunctionExpression => {
  const { type } = node;

  return type === TSESTree.AST_NODE_TYPES.ArrowFunctionExpression || type === TSESTree.AST_NODE_TYPES.FunctionExpression;
};
