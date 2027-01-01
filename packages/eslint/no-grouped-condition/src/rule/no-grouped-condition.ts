import { hoistConst } from '@lint-suite/rule-internals/utils/hoist-const.util.ts';
import { ESLintUtils, TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

type Options = [];
type MessageIds = 'groupedCondition' | 'hoistGroup';

const docs: TSESLint.RuleMetaDataDocs = {
  description: 'Require a mixed-operator group inside a logical condition to be hoisted into a named const'
};

const messages: Record<MessageIds, string> = {
  groupedCondition: 'This group mixes a different operator than its enclosing condition; hoist it into a named const.',
  hoistGroup: 'Extract the group into a named const.'
};

const meta: ESLintUtils.NamedCreateRuleMeta<MessageIds, unknown, Options> = {
  type: 'suggestion',
  docs,
  hasSuggestions: true,
  schema: [],
  messages
};

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-grouped-condition#readme'
);

const GROUP_NAME = 'isGroup';

const outermostLogical = (node: TSESTree.LogicalExpression): TSESTree.LogicalExpression => {
  let current = node;

  while (current.parent.type === TSESTree.AST_NODE_TYPES.LogicalExpression) {
    current = current.parent;
  }

  return current;
};

/** Whether the outermost logical expression around `node` is an `if` test or the whole value of a `const`. */
const isInCondition = (node: TSESTree.LogicalExpression): boolean => {
  const outermost = outermostLogical(node);
  const { parent } = outermost;

  if (parent.type === TSESTree.AST_NODE_TYPES.IfStatement) return parent.test === outermost;

  if (parent.type !== TSESTree.AST_NODE_TYPES.VariableDeclarator) return false;

  return parent.init === outermost && parent.parent.kind === 'const';
};

const suggestionsFor = (
  node: TSESTree.LogicalExpression,
  sourceCode: TSESLint.SourceCode
): TSESLint.SuggestionReportDescriptor<MessageIds>[] => {
  const fix = hoistConst({ node, name: GROUP_NAME, sourceCode });

  if (fix === null) return [];

  return [{ messageId: 'hoistGroup', fix }];
};

export default createRule<Options, MessageIds>({
  name: 'no-grouped-condition',
  meta,
  create(context) {
    const { sourceCode } = context;

    const listeners: TSESLint.RuleListener = {
      'LogicalExpression > LogicalExpression'(node: TSESTree.LogicalExpression): void {
        const { parent } = node;

        if (parent.type !== TSESTree.AST_NODE_TYPES.LogicalExpression) return;

        const hasSameOperator = node.operator === parent.operator;

        if (hasSameOperator) return;

        const isReported = isInCondition(node);

        if (!isReported) return;

        const suggest = suggestionsFor(node, sourceCode);
        const report: TSESLint.ReportDescriptor<MessageIds> = {
          node,
          messageId: 'groupedCondition',
          suggest
        };

        context.report(report);
      }
    };

    return listeners;
  }
});
