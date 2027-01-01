import { TSESTree } from '@typescript-eslint/utils';

import type { HoistStep } from '../common/hoist.type.ts';

/** Code inside these can run later, more than once or never, or it reads names that only exist inside. */
const CLOSED_PARENTS: ReadonlySet<TSESTree.AST_NODE_TYPES> = new Set([
  TSESTree.AST_NODE_TYPES.ArrowFunctionExpression,
  TSESTree.AST_NODE_TYPES.AssignmentPattern,
  TSESTree.AST_NODE_TYPES.CatchClause,
  TSESTree.AST_NODE_TYPES.DoWhileStatement,
  TSESTree.AST_NODE_TYPES.ForStatement,
  TSESTree.AST_NODE_TYPES.FunctionDeclaration,
  TSESTree.AST_NODE_TYPES.FunctionExpression,
  TSESTree.AST_NODE_TYPES.TSEnumMember,
  TSESTree.AST_NODE_TYPES.WhileStatement
]);

const LOGICAL_ASSIGNMENTS: ReadonlySet<string> = new Set(['&&=', '||=', '??=']);

/** The only child that runs once and before the rest of `parent`, or `null` when `parent` has no such limit. */
const onlyOpenChild = (parent: TSESTree.Node): TSESTree.Node | null => {
  const isListLoop = parent.type === TSESTree.AST_NODE_TYPES.ForInStatement || parent.type === TSESTree.AST_NODE_TYPES.ForOfStatement;

  if (isListLoop) return parent.right;

  if (parent.type === TSESTree.AST_NODE_TYPES.IfStatement) return parent.test;

  if (parent.type === TSESTree.AST_NODE_TYPES.VariableDeclaration) return parent.declarations[0];

  if (parent.type === TSESTree.AST_NODE_TYPES.WithStatement) return parent.object;

  return null;
};

const isFieldValue = ({ node, parent }: HoistStep): boolean => {
  const isField =
    parent.type === TSESTree.AST_NODE_TYPES.PropertyDefinition || parent.type === TSESTree.AST_NODE_TYPES.AccessorProperty;

  return isField && parent.value === node;
};

/** Every step from `node` up to `statement`. */
export const stepsTo = (statement: TSESTree.Node, node: TSESTree.Node): HoistStep[] => {
  const { parent } = node;

  if (node === statement || !parent) return [];

  const step: HoistStep = { node, parent };
  const nextSteps = stepsTo(statement, parent);

  return [step, ...nextSteps];
};

/** Whether the step leaves a place that code cannot be moved out of. */
export const isClosedStep = (step: HoistStep): boolean => {
  const isClosedParent = CLOSED_PARENTS.has(step.parent.type);
  const isField = isFieldValue(step);

  if (isClosedParent || isField) return true;

  const openChild = onlyOpenChild(step.parent);

  return openChild !== null && openChild !== step.node;
};

/** `a?.b` and `a?.b.c`, where the rest of the chain is skipped without `a`. */
const isInOptionalChain = (node: TSESTree.Node): boolean => {
  if (node.type === TSESTree.AST_NODE_TYPES.TSNonNullExpression) return isInOptionalChain(node.expression);

  if (node.type === TSESTree.AST_NODE_TYPES.CallExpression) return node.optional || isInOptionalChain(node.callee);

  if (node.type === TSESTree.AST_NODE_TYPES.MemberExpression) return node.optional || isInOptionalChain(node.object);

  return false;
};

/** An argument or a computed key behind `?.`. */
const isSkippedByChain = ({ node, parent }: HoistStep): boolean => {
  const isArgument = parent.type === TSESTree.AST_NODE_TYPES.CallExpression && node !== parent.callee;
  const isKey = parent.type === TSESTree.AST_NODE_TYPES.MemberExpression && node === parent.property;
  const isInChain = isInOptionalChain(parent);

  return isInChain && (isArgument || isKey);
};

/** Whether the statement can run without the code of the step. */
export const isSkippableStep = (step: HoistStep): boolean => {
  const { node, parent } = step;

  if (parent.type === TSESTree.AST_NODE_TYPES.LogicalExpression) return node === parent.right;

  if (parent.type === TSESTree.AST_NODE_TYPES.AssignmentExpression) {
    return node === parent.right && LOGICAL_ASSIGNMENTS.has(parent.operator);
  }

  if (parent.type === TSESTree.AST_NODE_TYPES.ConditionalExpression) return node !== parent.test;

  if (parent.type === TSESTree.AST_NODE_TYPES.SwitchCase) return node === parent.test;

  return isSkippedByChain(step);
};
