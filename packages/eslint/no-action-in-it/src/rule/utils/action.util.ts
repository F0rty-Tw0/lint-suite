import { TSESTree } from '@typescript-eslint/utils';

import type { AssertionCheck } from '../common/no-action-in-it.type.ts';
import { isWrapper, rootOf } from './call-chain.util.ts';

const ACTION_TYPES = [
  TSESTree.AST_NODE_TYPES.AssignmentExpression,
  TSESTree.AST_NODE_TYPES.ImportExpression,
  TSESTree.AST_NODE_TYPES.NewExpression,
  TSESTree.AST_NODE_TYPES.TaggedTemplateExpression,
  TSESTree.AST_NODE_TYPES.UpdateExpression
];

/** The expressions whose own effect is the effect of the node: both sides of `a && b`, the `a()` of `void a()`. */
const partsOf = (node: TSESTree.Node): TSESTree.Node[] => {
  if (isWrapper(node)) return [node.expression];

  if (node.type === TSESTree.AST_NODE_TYPES.UnaryExpression) return [node.argument];

  if (node.type === TSESTree.AST_NODE_TYPES.LogicalExpression) return [node.left, node.right];

  if (node.type === TSESTree.AST_NODE_TYPES.ConditionalExpression) return [node.test, node.consequent, node.alternate];

  if (node.type === TSESTree.AST_NODE_TYPES.SequenceExpression) return node.expressions;

  return [];
};

export const isAction = (node: TSESTree.Node, isAssertion: AssertionCheck): boolean => {
  if (node.type === TSESTree.AST_NODE_TYPES.AwaitExpression) return !isAssertion(node.argument);

  if (node.type === TSESTree.AST_NODE_TYPES.CallExpression) return !isAssertion(node);

  const isDelete = node.type === TSESTree.AST_NODE_TYPES.UnaryExpression && node.operator === 'delete';
  const hasActionType = ACTION_TYPES.some((type) => type === node.type);

  if (isDelete || hasActionType) return true;

  const parts = partsOf(node);

  return parts.some((part) => isAction(part, isAssertion));
};

/** `await save()` and `(await save()).id`, but not `await expect(save()).rejects.toThrow()`. */
export const isAwaitedValue = (node: TSESTree.Node, isAssertion: AssertionCheck): boolean => {
  const root = rootOf(node);

  return root.type === TSESTree.AST_NODE_TYPES.AwaitExpression && !isAssertion(root.argument);
};
