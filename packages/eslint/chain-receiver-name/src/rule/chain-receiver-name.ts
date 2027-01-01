import type { ConstHoister } from '@lint-suite/rule-internals/common/hoist.type.ts';
import { constHoister } from '@lint-suite/rule-internals/constant-names.ts';
import { shortCode } from '@lint-suite/rule-internals/utils/short-code.util.ts';
import { ESLintUtils, TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

type Options = [];
type MessageIds = 'chainReceiver' | 'extractReceiver';

const docs: TSESLint.RuleMetaDataDocs = {
  description: 'Require a call chain to start from a name, not an inline expression'
};

const messages: Record<MessageIds, string> = {
  chainReceiver:
    'Call chain starts from an inline expression. Write `const <name> = {{ code }};` above the statement and start the chain from `<name>`.',
  extractReceiver: "Extract the receiver to a 'value' constant."
};

const meta: ESLintUtils.NamedCreateRuleMeta<MessageIds, unknown, Options> = {
  type: 'suggestion',
  docs,
  hasSuggestions: true,
  schema: [],
  messages
};

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/chain-receiver-name#readme'
);

const UNNAMED_RECEIVER_TYPES = new Set([
  TSESTree.AST_NODE_TYPES.LogicalExpression,
  TSESTree.AST_NODE_TYPES.ConditionalExpression,
  TSESTree.AST_NODE_TYPES.ObjectExpression,
  TSESTree.AST_NODE_TYPES.ArrayExpression,
  TSESTree.AST_NODE_TYPES.AwaitExpression,
  TSESTree.AST_NODE_TYPES.BinaryExpression,
  TSESTree.AST_NODE_TYPES.TemplateLiteral
]);

const suggestionsFor = (receiver: TSESTree.Expression, hoist: ConstHoister): TSESLint.SuggestionReportDescriptor<MessageIds>[] => {
  const fix = hoist({ node: receiver, name: 'value' });

  if (fix === null) return [];

  return [{ messageId: 'extractReceiver', fix }];
};

export default createRule<Options, MessageIds>({
  name: 'chain-receiver-name',
  meta,
  create(context) {
    const { sourceCode } = context;
    const hoist = constHoister(sourceCode);

    const listeners: TSESLint.RuleListener = {
      MemberExpression(node): void {
        const isUnnamedReceiver = UNNAMED_RECEIVER_TYPES.has(node.object.type);

        if (!isUnnamedReceiver) return;

        const code = shortCode(node.object, sourceCode);
        const data = { code };
        const suggest = suggestionsFor(node.object, hoist);
        const report: TSESLint.ReportDescriptor<MessageIds> = {
          node,
          messageId: 'chainReceiver',
          data,
          suggest
        };

        context.report(report);
      }
    };

    return listeners;
  }
});
