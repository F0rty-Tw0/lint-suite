import type { ConstHoister } from '@lint-suite/rule-internals/common/hoist.type.ts';
import { constHoister } from '@lint-suite/rule-internals/constant-names.ts';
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

type MessageData = { readonly code: string };

const suggestionsFor = (
  argument: TSESTree.Expression,
  data: MessageData,
  hoist: ConstHoister
): TSESLint.SuggestionReportDescriptor<MessageIds>[] => {
  const fix = hoist({ node: argument, name: 'spread' });

  if (fix === null) return [];

  return [{ messageId: 'spreadExpression', data, fix }];
};

export default createRule<Options, MessageIds>({
  name: 'no-spread-expression',
  meta,
  create(context) {
    const { sourceCode } = context;
    const hoist = constHoister(sourceCode);

    const listeners: TSESLint.RuleListener = {
      SpreadElement(node): void {
        const isAllowed = ALLOWED_ARGUMENT_TYPES.has(node.argument.type);

        if (isAllowed) return;

        const code = shortCode(node.argument, sourceCode);
        const data: MessageData = { code };
        const suggest = suggestionsFor(node.argument, data, hoist);
        const report: TSESLint.ReportDescriptor<MessageIds> = {
          node,
          messageId: 'spreadExpression',
          data,
          suggest
        };

        context.report(report);
      }
    };

    return listeners;
  }
});
