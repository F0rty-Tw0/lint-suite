import { withoutTypeWrapper } from '@lint-suite/rule-internals/utils/type-wrapper.util.ts';
import { ESLintUtils, TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import { isNarrowable, optionalReceiverOf } from './utils/optional-receiver.util.ts';
import { passesOnUndefined } from './utils/weak-matcher.util.ts';

type Options = [];
type MessageIds = 'weakOptionalExpect' | 'weakOptionalExpectCall';

const docs: TSESLint.RuleMetaDataDocs = {
  description: 'Disallow an optional chain in `expect()` when the matcher also passes on a missing value'
};

const messages: Record<MessageIds, string> = {
  weakOptionalExpect:
    "This also passes when `{{receiver}}` is missing. Add `assert({{receiver}}, 'reason')` first, then drop the `?.`.",
  weakOptionalExpectCall:
    'This also passes when `{{receiver}}` is missing. Store it in a constant, `assert` that constant, then drop the `?.`.'
};

const meta: ESLintUtils.NamedCreateRuleMeta<MessageIds, unknown, Options> = {
  type: 'problem',
  docs,
  schema: [],
  messages
};

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-weak-optional-expect#readme'
);

const propertyNameOf = (node: TSESTree.Node): string | null => {
  if (node.type !== TSESTree.AST_NODE_TYPES.MemberExpression) return null;

  if (node.property.type !== TSESTree.AST_NODE_TYPES.Identifier || node.computed) return null;

  return node.property.name;
};

/** `expect` or `expect.soft`. */
const isExpectCallee = (callee: TSESTree.Expression): boolean => {
  const isSoft = callee.type === TSESTree.AST_NODE_TYPES.MemberExpression && propertyNameOf(callee) === 'soft';
  const target = isSoft ? callee.object : callee;

  return target.type === TSESTree.AST_NODE_TYPES.Identifier && target.name === 'expect';
};

/** The optional chain in `expect(a?.b)`, also inside `await`, `as`, `satisfies` or `!`. */
const chainIn = (node: TSESTree.Node | undefined): TSESTree.ChainExpression | null => {
  if (node === undefined) return null;

  const value = withoutTypeWrapper(node);

  if (value.type === TSESTree.AST_NODE_TYPES.ChainExpression) return value;

  if (value.type === TSESTree.AST_NODE_TYPES.AwaitExpression) return chainIn(value.argument);

  return null;
};

const expectedChain = (node: TSESTree.Expression): TSESTree.ChainExpression | null => {
  if (node.type !== TSESTree.AST_NODE_TYPES.CallExpression) return null;

  const isExpectCall = isExpectCallee(node.callee);

  if (!isExpectCall) return null;

  return chainIn(node.arguments[0]);
};

export default createRule<Options, MessageIds>({
  name: 'no-weak-optional-expect',
  meta,
  create(context) {
    const { sourceCode } = context;

    const listeners: TSESLint.RuleListener = {
      CallExpression(node): void {
        const { callee } = node;

        if (callee.type !== TSESTree.AST_NODE_TYPES.MemberExpression) return;

        const matcher = propertyNameOf(callee);

        if (matcher === null) return;

        const modified = callee.object;
        const isNegated = modified.type === TSESTree.AST_NODE_TYPES.MemberExpression && propertyNameOf(modified) === 'not';
        const target = isNegated ? modified.object : modified;
        const chain = expectedChain(target);

        if (chain === null) return;

        const isWeak = passesOnUndefined(matcher, node.arguments[0], isNegated);

        if (!isWeak) return;

        const receiver = optionalReceiverOf(chain);
        const messageId = isNarrowable(receiver) ? 'weakOptionalExpect' : 'weakOptionalExpectCall';
        const data = { receiver: sourceCode.getText(receiver) };

        context.report({ node: chain, messageId, data });
      }
    };

    return listeners;
  }
});
