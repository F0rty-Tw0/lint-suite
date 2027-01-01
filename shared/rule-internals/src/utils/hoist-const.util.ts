import { TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import type { HoistRequest } from '../common/hoist.type.ts';
import { enclosingStatement } from './enclosing-statement.util.ts';
import { isClosedStep, isSkippableStep, stepsTo } from './hoist-step.util.ts';
import { indentOf } from './indent-of.util.ts';
import { lineBreakOf } from './line-break.util.ts';
import { hasRunEffect } from './run-effect.util.ts';

/** In `@sealed export class A {}` the export statement starts after the decorator. */
const startOf = (statement: TSESTree.Node): number => {
  const isExport =
    statement.type === TSESTree.AST_NODE_TYPES.ExportDefaultDeclaration ||
    statement.type === TSESTree.AST_NODE_TYPES.ExportNamedDeclaration;
  const [start] = statement.range;

  if (!isExport || statement.declaration?.type !== TSESTree.AST_NODE_TYPES.ClassDeclaration) return start;

  const decoratorStart = statement.declaration.decorators[0]?.range[0] ?? start;

  return Math.min(start, decoratorStart);
};

const valueTextOf = (node: TSESTree.Node, sourceCode: TSESLint.SourceCode): string => {
  const text = sourceCode.getText(node);
  const isList = node.type === TSESTree.AST_NODE_TYPES.SequenceExpression;

  return isList ? `(${text})` : text;
};

const isMovable = (request: HoistRequest, statement: TSESTree.Node): boolean => {
  const { node, sourceCode, includesSkippedCalls = false } = request;
  const steps = stepsTo(statement, node);
  const isClosed = steps.some(isClosedStep);

  if (isClosed) return false;

  const isSkippable = steps.some(isSkippableStep);

  if (includesSkippedCalls || !isSkippable) return true;

  return !hasRunEffect(node, sourceCode.visitorKeys);
};

/**
 * A fix that gives the expression a name in a constant above its statement. `null` when that would change what the code does:
 * the expression runs later, more than once or not always, or it reads a name that does not exist above the statement.
 */
export const hoistConst = (request: HoistRequest): TSESLint.ReportFixFunction | null => {
  const { node, name, sourceCode } = request;
  const statement = enclosingStatement(node);
  const canMove = isMovable(request, statement);

  if (!canMove) return null;

  const start = startOf(statement);
  const indent = indentOf(statement, sourceCode);
  const lineBreak = lineBreakOf(sourceCode.text);
  const valueText = valueTextOf(node, sourceCode);
  const declaration = `const ${name} = ${valueText};${lineBreak}${indent}`;

  return (fixer) => [fixer.insertTextBeforeRange([start, start], declaration), fixer.replaceText(node, name)];
};
