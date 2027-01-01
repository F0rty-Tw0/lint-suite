import { lineBreakOf } from '@lint-suite/rule-internals/utils/line-break.util.ts';
import { hasLineDirective } from '@lint-suite/rule-internals/utils/line-directive.util.ts';
import { losesComment, wrappingRange } from '@lint-suite/rule-internals/utils/wrapped-expression.util.ts';
import { ESLintUtils, TSESTree } from '@typescript-eslint/utils';
import type { JSONSchema, TSESLint } from '@typescript-eslint/utils';

type Options = [];
type MessageIds = 'arrowBodyWrapped';

const docs: TSESLint.RuleMetaDataDocs = {
  description: 'Require an expression-bodied arrow function to fit on one line'
};

const messages: Record<MessageIds, string> = {
  arrowBodyWrapped: 'Expression body of this arrow function spans multiple lines; wrap it in a block with an explicit return.'
};

const schema: JSONSchema.JSONSchema4[] = [];

const meta: ESLintUtils.NamedCreateRuleMeta<MessageIds, unknown, Options> = {
  type: 'suggestion',
  docs,
  fixable: 'code',
  schema,
  messages
};

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/arrow-fits-line'
);

const isMultiLine = (body: TSESTree.Expression): boolean => body.loc.start.line !== body.loc.end.line;

const arrowIndent = (node: TSESTree.ArrowFunctionExpressionWithExpressionBody, sourceCode: TSESLint.SourceCode): string => {
  const line = sourceCode.lines[node.loc.start.line - 1] ?? '';
  const leadingWhitespace = /^\s*/u.exec(line);

  return leadingWhitespace ? leadingWhitespace[0] : '';
};

const wrappedBody = (indent: string, bodyText: string, lineBreak: string): string => {
  const innerIndent = `${indent}  `;

  return `{${lineBreak}${innerIndent}return ${bodyText};${lineBreak}${indent}}`;
};

export default createRule<Options, MessageIds>({
  name: 'arrow-fits-line',
  meta,
  create(context) {
    const { sourceCode } = context;

    const listeners: TSESLint.RuleListener = {
      'ArrowFunctionExpression[expression=true]'(node: TSESTree.ArrowFunctionExpressionWithExpressionBody): void {
        const isObjectBody = node.body.type === TSESTree.AST_NODE_TYPES.ObjectExpression;

        if (isObjectBody) return;

        const isMultiLineBody = isMultiLine(node.body);

        if (!isMultiLineBody) return;

        const indent = arrowIndent(node, sourceCode);
        const bodyText = sourceCode.getText(node.body);
        const range = wrappingRange(node.body, sourceCode);
        const lineBreak = lineBreakOf(sourceCode.text);
        const replacement = wrappedBody(indent, bodyText, lineBreak);
        const wrapBody: TSESLint.ReportFixFunction = (fixer) => fixer.replaceTextRange(range, replacement);
        const dropsComment = losesComment(node.body, range, sourceCode);
        // The fix moves the first and last line of the body away from such a comment.
        const hasDirective = hasLineDirective([node.body], sourceCode);
        const isUnsafe = dropsComment || hasDirective;
        const fix = isUnsafe ? null : wrapBody;
        const report: TSESLint.ReportDescriptor<MessageIds> = {
          node,
          messageId: 'arrowBodyWrapped',
          fix
        };

        context.report(report);
      }
    };

    return listeners;
  }
});
