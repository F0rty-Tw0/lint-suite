import { enclosingStatement } from '@lint-suite/rule-internals/utils/enclosing-statement.util.ts';
import { indentOf } from '@lint-suite/rule-internals/utils/indent-of.util.ts';
import { lineBreakOf } from '@lint-suite/rule-internals/utils/line-break.util.ts';
import { shortCode } from '@lint-suite/rule-internals/utils/short-code.util.ts';
import { ESLintUtils, TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

type Options = [];
type MessageIds = 'spreadExpression';

const docs: TSESLint.RuleMetaDataDocs = {
  description: 'Require a spread argument to be an identifier or member access, not an inline expression'
};

const messages: Record<MessageIds, string> = {
  spreadExpression:
    'Spread argument is an inline expression. Write `const <name> = {{ code }};` above the statement and spread `<name>`.'
};

const meta: ESLintUtils.NamedCreateRuleMeta<MessageIds, unknown, Options> = {
  type: 'suggestion',
  docs,
  hasSuggestions: true,
  schema: [],
  messages
};

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-spread-expression#readme'
);

const ALLOWED_ARGUMENT_TYPES = new Set([TSESTree.AST_NODE_TYPES.Identifier, TSESTree.AST_NODE_TYPES.MemberExpression]);

export default createRule<Options, MessageIds>({
  name: 'no-spread-expression',
  meta,
  create(context) {
    const { sourceCode } = context;

    const listeners: TSESLint.RuleListener = {
      SpreadElement(node): void {
        const isAllowed = ALLOWED_ARGUMENT_TYPES.has(node.argument.type);

        if (isAllowed) return;

        const statement = enclosingStatement(node);
        const indent = indentOf(statement, sourceCode);
        const argumentText = sourceCode.getText(node.argument);
        const lineBreak = lineBreakOf(sourceCode.text);
        const fix: TSESLint.ReportFixFunction = (fixer) => {
          const declaration = fixer.insertTextBefore(statement, `const spread = ${argumentText};${lineBreak}${indent}`);
          const replaced = fixer.replaceText(node.argument, 'spread');
          const fixes = [declaration, replaced];

          return fixes;
        };
        const code = shortCode(node.argument, sourceCode);
        const data = { code };
        const suggestion: TSESLint.SuggestionReportDescriptor<MessageIds> = {
          messageId: 'spreadExpression',
          data,
          fix
        };
        const report: TSESLint.ReportDescriptor<MessageIds> = {
          node,
          messageId: 'spreadExpression',
          data,
          suggest: [suggestion]
        };

        context.report(report);
      }
    };

    return listeners;
  }
});
