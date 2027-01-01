import { TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import type { HoistRequest } from '../common/hoist.type.ts';
import { enclosingStatement } from './enclosing-statement.util.ts';
import { isClosedStep, isSkippableStep, stepsTo } from './hoist-step.util.ts';
import { indentOf } from './indent-of.util.ts';
import { lineBreakOf } from './line-break.util.ts';
import { hasLineDirective } from './line-directive.util.ts';
import { hasRunEffect } from './run-effect.util.ts';

const WORD = /\w/u;

/** The statement, or its decorator: in `@sealed export class A {}` the export statement starts after the decorator. */
const firstNodeOf = (statement: TSESTree.Node): TSESTree.Node => {
  const isExport =
    statement.type === TSESTree.AST_NODE_TYPES.ExportDefaultDeclaration ||
    statement.type === TSESTree.AST_NODE_TYPES.ExportNamedDeclaration;

  if (!isExport || statement.declaration?.type !== TSESTree.AST_NODE_TYPES.ClassDeclaration) return statement;

  const [decorator] = statement.declaration.decorators;

  return decorator && decorator.range[0] < statement.range[0] ? decorator : statement;
};

const valueTextOf = (node: TSESTree.Node, sourceCode: TSESLint.SourceCode): string => {
  const text = sourceCode.getText(node);
  const isList = node.type === TSESTree.AST_NODE_TYPES.SequenceExpression;

  return isList ? `(${text})` : text;
};

/** The name, with a space where it would join a word: `typeof[a].b` and `load()in a` need none around the old code. */
const nameTextOf = ({ node, name, sourceCode }: HoistRequest): string => {
  const [start, end] = node.range;
  const before = sourceCode.text.charAt(start - 1);
  const after = sourceCode.text.charAt(end);
  const spaceBefore = WORD.test(before) ? ' ' : '';
  const spaceAfter = WORD.test(after) ? ' ' : '';

  return `${spaceBefore}${name}${spaceAfter}`;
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
 * the expression runs later, more than once or not always, or it reads a name that does not exist above the statement. Also
 * `null` when a comment such as `// @ts-expect-error` would no longer apply to the code that it is for.
 */
export const hoistConst = (request: HoistRequest): TSESLint.ReportFixFunction | null => {
  const { node, name, sourceCode } = request;
  const statement = enclosingStatement(node);
  const canMove = isMovable(request, statement);

  if (!canMove) return null;

  const firstNode = firstNodeOf(statement);
  const losesDirective = hasLineDirective([firstNode, node], sourceCode);

  if (losesDirective) return null;

  const nameText = nameTextOf(request);
  const indent = indentOf(statement, sourceCode);
  const lineBreak = lineBreakOf(sourceCode.text);
  const valueText = valueTextOf(node, sourceCode);
  const declaration = `const ${name} = ${valueText};${lineBreak}${indent}`;

  return (fixer) => [fixer.insertTextBefore(firstNode, declaration), fixer.replaceText(node, nameText)];
};
