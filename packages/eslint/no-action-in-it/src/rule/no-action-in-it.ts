import { toRegExp } from '@lint-suite/rule-internals/utils/to-regexp.util.ts';
import { ESLintUtils, TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import { meta } from './common/no-action-in-it.const.ts';
import type { AssertionCheck, AssertionScope, MessageIds, Options } from './common/no-action-in-it.type.ts';
import { isAction, isAwaitedValue } from './utils/action.util.ts';
import { isAssertionIn } from './utils/assertion.util.ts';
import { contextNamesOf } from './utils/context-names.util.ts';
import { testCallbackOf } from './utils/test-callback.util.ts';

type RuleContext = Readonly<TSESLint.RuleContext<MessageIds, Options>>;

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-action-in-it#readme'
);

const checkExpression = (context: RuleContext, node: TSESTree.ExpressionStatement, isAssertion: AssertionCheck): void => {
  const isReported = isAction(node.expression, isAssertion);

  if (!isReported) return;

  context.report({ node, messageId: 'actionInTest' });
};

const checkVariables = (context: RuleContext, node: TSESTree.VariableDeclaration, isAssertion: AssertionCheck): void => {
  for (const declarator of node.declarations) {
    if (declarator.init === null) continue;

    const isReported = isAwaitedValue(declarator.init, isAssertion);

    if (isReported) context.report({ node: declarator, messageId: 'awaitedValueInTest' });
  }
};

export default createRule<Options, MessageIds>({
  name: 'no-action-in-it',
  meta,
  create(context, [{ assertionPatterns, allowAwaitedValues }]) {
    const { sourceCode } = context;
    const { visitorKeys } = sourceCode;
    const patterns = assertionPatterns.map(toRegExp);

    const listeners: TSESLint.RuleListener = {
      CallExpression(node): void {
        const callback = testCallbackOf(node);

        if (callback?.body.type !== TSESTree.AST_NODE_TYPES.BlockStatement) return;

        const declared = sourceCode.getDeclaredVariables(callback);
        const contextNames = contextNamesOf(declared);
        const scope: AssertionScope = { patterns, contextNames, visitorKeys };
        const isAssertion: AssertionCheck = (each) => isAssertionIn(each, scope);

        for (const statement of callback.body.body) {
          if (statement.type === TSESTree.AST_NODE_TYPES.ExpressionStatement) checkExpression(context, statement, isAssertion);

          if (statement.type === TSESTree.AST_NODE_TYPES.VariableDeclaration && !allowAwaitedValues) {
            checkVariables(context, statement, isAssertion);
          }
        }
      }
    };

    return listeners;
  }
});
