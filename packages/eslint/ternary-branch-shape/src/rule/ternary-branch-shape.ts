import { shortCode } from '@lint-suite/rule-internals/utils/short-code.util.ts';
import { ESLintUtils, TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

type Options = [];
type MessageIds = 'ternaryBranch';
type Branch = 'alternate' | 'consequent';
type RuleContext = Readonly<TSESLint.RuleContext<MessageIds, Options>>;

const docs: TSESLint.RuleMetaDataDocs = {
  description: 'Require ternary branches to hold only names, literals, or plain member access'
};

const messages: Record<MessageIds, string> = {
  ternaryBranch:
    'Ternary {{ branch }} must be a name, literal, or plain member access. Write `const <name> = {{ code }};` above the statement and use `<name>`. If it may only run on this side, use an `if` guard instead of the ternary.'
};

const meta: ESLintUtils.NamedCreateRuleMeta<MessageIds, unknown, Options> = {
  type: 'suggestion',
  docs,
  schema: [],
  messages
};

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/ternary-branch-shape#readme'
);

const isPlainMemberAccess = (node: TSESTree.MemberExpression): boolean => {
  let current: TSESTree.Expression = node;

  while (current.type === TSESTree.AST_NODE_TYPES.MemberExpression) {
    current = current.object;
  }

  return current.type !== TSESTree.AST_NODE_TYPES.CallExpression;
};

const isAllowedBranch = (node: TSESTree.Expression): boolean => {
  if (node.type === TSESTree.AST_NODE_TYPES.Identifier) return true;

  if (node.type === TSESTree.AST_NODE_TYPES.Literal) return true;

  if (node.type === TSESTree.AST_NODE_TYPES.TemplateLiteral) return true;

  if (node.type === TSESTree.AST_NODE_TYPES.UnaryExpression) return node.argument.type === TSESTree.AST_NODE_TYPES.Literal;

  if (node.type === TSESTree.AST_NODE_TYPES.MemberExpression) return isPlainMemberAccess(node);

  return false;
};

const checkBranch = (node: TSESTree.Expression, branch: Branch, context: RuleContext): void => {
  const isAllowed = isAllowedBranch(node);

  if (isAllowed) return;

  const code = shortCode(node, context.sourceCode);
  const data = { branch, code };
  const report: TSESLint.ReportDescriptor<MessageIds> = {
    node,
    messageId: 'ternaryBranch',
    data
  };

  context.report(report);
};

export default createRule<Options, MessageIds>({
  name: 'ternary-branch-shape',
  meta,
  create(context) {
    const listeners: TSESLint.RuleListener = {
      ConditionalExpression(node): void {
        checkBranch(node.consequent, 'consequent', context);
        checkBranch(node.alternate, 'alternate', context);
      }
    };

    return listeners;
  }
});
