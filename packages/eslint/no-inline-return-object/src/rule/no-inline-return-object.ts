import { indentOf } from '@lint-suite/rule-internals/utils/indent-of.util.ts';
import { lineBreakOf } from '@lint-suite/rule-internals/utils/line-break.util.ts';
import { ESLintUtils, TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import { declaredResultType } from './utils/declared-result-type.util.ts';
import { hasLineDirective } from './utils/line-directive.util.ts';
import { resultName } from './utils/result-name.util.ts';

type Options = [];
type MessageIds = 'inlineReturnObject';
type TextRange = Readonly<[number, number]>;

/** A `return` statement or an expression-bodied arrow function that returns an object literal. */
type InlineReturn = {
  readonly node: TSESTree.ArrowFunctionExpression | TSESTree.ReturnStatement;
  readonly objectExpression: TSESTree.ObjectExpression;
  readonly range: TextRange;
  readonly needsBlock: boolean;
};

const docs: TSESLint.RuleMetaDataDocs = {
  description: 'Require an inline returned object literal to be named as a constant first'
};

const messages: Record<MessageIds, string> = {
  inlineReturnObject: 'Object literal is returned inline; name it as a constant first.'
};

const meta: ESLintUtils.NamedCreateRuleMeta<MessageIds, unknown, Options> = {
  type: 'suggestion',
  docs,
  fixable: 'code',
  hasSuggestions: true,
  schema: [],
  messages
};

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-inline-return-object#readme'
);

/** The range of the object with every pair of parentheses around it. */
const wrappingRange = (objectExpression: TSESTree.ObjectExpression, sourceCode: TSESLint.SourceCode): TextRange => {
  let before = sourceCode.getTokenBefore(objectExpression);
  let after = sourceCode.getTokenAfter(objectExpression);
  let range: TextRange = objectExpression.range;

  while (before?.value === '(' && after?.value === ')') {
    range = [before.range[0], after.range[1]];
    before = sourceCode.getTokenBefore(before);
    after = sourceCode.getTokenAfter(after);
  }

  return range;
};

const isWithin = (inner: TextRange, outer: TextRange): boolean => inner[0] >= outer[0] && inner[1] <= outer[1];

/** Whether the replaced text holds a comment outside the object, which the new text would drop. */
const losesComment = ({ objectExpression, range }: InlineReturn, sourceCode: TSESLint.SourceCode): boolean => {
  const comments = sourceCode.getAllComments();

  return comments.some((comment) => isWithin(comment.range, range) && !isWithin(comment.range, objectExpression.range));
};

const namedReturn = (
  inlineReturn: InlineReturn,
  name: string,
  type: TSESTree.TypeNode | null,
  sourceCode: TSESLint.SourceCode
): string => {
  const { node, objectExpression, needsBlock } = inlineReturn;
  const outerIndent = indentOf(node, sourceCode);
  const indent = needsBlock ? `${outerIndent}  ` : outerIndent;
  const lineBreak = lineBreakOf(sourceCode.text);
  const objectText = sourceCode.getText(objectExpression);
  const annotation = type === null ? '' : `: ${sourceCode.getText(type)}`;
  const statements = `const ${name}${annotation} = ${objectText};${lineBreak}${lineBreak}${indent}return ${name};`;

  if (!needsBlock) return statements;

  return `{${lineBreak}${indent}${statements}${lineBreak}${outerIndent}}`;
};

const isLastInBlock = (node: InlineReturn['node']): boolean => {
  if (node.parent.type !== TSESTree.AST_NODE_TYPES.BlockStatement) return false;

  const last = node.parent.body.at(-1);

  return last === node;
};

/**
 * Whether `--fix` can apply the new text. A `return` must be the last statement of its block: a second `return` or a
 * function after it can get a constant with the same name in the same run. The fix also moves code to other lines and repeats the
 * type, so a comment such as `// @ts-expect-error` must not apply to either.
 */
const isSafeToFix = (inlineReturn: InlineReturn, type: TSESTree.TypeNode | null, sourceCode: TSESLint.SourceCode): boolean => {
  const { node, objectExpression, needsBlock } = inlineReturn;

  if (type === null) return false;

  const isLast = isLastInBlock(node);

  // The braces that the fix adds hold nothing else.
  if (!needsBlock && !isLast) return false;

  return !hasLineDirective([node, objectExpression, type], sourceCode);
};

const descriptorOf = (inlineReturn: InlineReturn, sourceCode: TSESLint.SourceCode): TSESLint.ReportDescriptor<MessageIds> => {
  const { node, objectExpression, range, needsBlock } = inlineReturn;
  const block = needsBlock ? objectExpression : node.parent;
  const report: TSESLint.ReportDescriptor<MessageIds> = { node, messageId: 'inlineReturnObject' };
  const scope = sourceCode.getScope(node);
  const type = declaredResultType(node, sourceCode);
  const name = resultName(type, { scope, block, objectExpression, sourceCode });
  const dropsComment = losesComment(inlineReturn, sourceCode);

  if (name === null || dropsComment) return report;

  const replacement = namedReturn(inlineReturn, name, type, sourceCode);
  const fix: TSESLint.ReportFixFunction = (fixer) => fixer.replaceTextRange(range, replacement);
  const isSafe = isSafeToFix(inlineReturn, type, sourceCode);

  if (isSafe) {
    const fixed: TSESLint.ReportDescriptor<MessageIds> = { ...report, fix };

    return fixed;
  }

  const suggest: TSESLint.SuggestionReportDescriptor<MessageIds>[] = [{ messageId: 'inlineReturnObject', fix }];

  const suggested: TSESLint.ReportDescriptor<MessageIds> = { ...report, suggest };

  return suggested;
};

export default createRule<Options, MessageIds>({
  name: 'no-inline-return-object',
  meta,
  create(context) {
    const { sourceCode } = context;

    const listeners: TSESLint.RuleListener = {
      ReturnStatement(node): void {
        if (node.argument?.type !== TSESTree.AST_NODE_TYPES.ObjectExpression) return;

        const needsBlock = node.parent.type !== TSESTree.AST_NODE_TYPES.BlockStatement;
        const inlineReturn: InlineReturn = { node, objectExpression: node.argument, range: node.range, needsBlock };
        const report = descriptorOf(inlineReturn, sourceCode);

        context.report(report);
      },
      ArrowFunctionExpression(node): void {
        if (node.body.type !== TSESTree.AST_NODE_TYPES.ObjectExpression) return;

        const objectExpression = node.body;
        const range = wrappingRange(objectExpression, sourceCode);
        const inlineReturn: InlineReturn = { node, objectExpression, range, needsBlock: true };
        const report = descriptorOf(inlineReturn, sourceCode);

        context.report(report);
      }
    };

    return listeners;
  }
});
