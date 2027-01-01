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

/** `[...list]` and `run(...list)` throw when `list` is missing. `{ ...options }` does not. */
const isListSpread = (node: TSESTree.Node): boolean => {
  return node.type === TSESTree.AST_NODE_TYPES.SpreadElement && node.parent.type !== TSESTree.AST_NODE_TYPES.ObjectExpression;
};

/** `key in order` and `order instanceof Order` throw when the right side is missing. */
const isObjectCheck = (node: TSESTree.Node): boolean => {
  if (node.type !== TSESTree.AST_NODE_TYPES.BinaryExpression) return false;

  return node.operator === 'in' || node.operator === 'instanceof';
};

/** Whether the code throws when a value that it reads is missing. */
const needsValue = (node: TSESTree.Node): boolean => {
  const isRead = isUnguardedRead(node);
  const isSpread = isListSpread(node);
  const isCheck = isObjectCheck(node);

  return isRead || isSpread || isCheck;
};

/** Whether it matters that the code runs: it can change something, take time or throw. */
export const hasRunEffect = (node: TSESTree.Node, visitorKeys: TSESLint.SourceCode.VisitorKeys): boolean => {
  const isEffect = EFFECT_TYPES.has(node.type);
  const isDelete = node.type === TSESTree.AST_NODE_TYPES.UnaryExpression && node.operator === 'delete';
  const canThrow = needsValue(node);

  if (isEffect || isDelete || canThrow) return true;

  const children = childrenOf(node, visitorKeys);

  return children.some((child) => hasRunEffect(child, visitorKeys));
};
