import { TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

const EFFECT_TYPES: ReadonlySet<TSESTree.AST_NODE_TYPES> = new Set([
  TSESTree.AST_NODE_TYPES.AssignmentExpression,
  TSESTree.AST_NODE_TYPES.AwaitExpression,
  TSESTree.AST_NODE_TYPES.CallExpression,
  TSESTree.AST_NODE_TYPES.ImportExpression,
  TSESTree.AST_NODE_TYPES.NewExpression,
  TSESTree.AST_NODE_TYPES.TaggedTemplateExpression,
  TSESTree.AST_NODE_TYPES.UpdateExpression,
  TSESTree.AST_NODE_TYPES.YieldExpression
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

/** A read such as `order.id` throws when `order` is missing. */
const isUnguardedRead = (node: TSESTree.Node): boolean => {
  if (node.type !== TSESTree.AST_NODE_TYPES.MemberExpression) return false;

  return !node.optional && node.object.type !== TSESTree.AST_NODE_TYPES.ThisExpression;
};

/** Whether it matters that the code runs: it can change something, take time or throw. */
export const hasRunEffect = (node: TSESTree.Node, visitorKeys: TSESLint.SourceCode.VisitorKeys): boolean => {
  const isEffect = EFFECT_TYPES.has(node.type);
  const isDelete = node.type === TSESTree.AST_NODE_TYPES.UnaryExpression && node.operator === 'delete';
  const isRead = isUnguardedRead(node);

  if (isEffect || isDelete || isRead) return true;

  const children = childrenOf(node, visitorKeys);

  return children.some((child) => hasRunEffect(child, visitorKeys));
};
