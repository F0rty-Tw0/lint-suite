import { TEST_FOLDER } from '@lint-suite/rule-internals/common/test-folder.const.ts';
import { workspacePath } from '@lint-suite/rule-internals/file-path.ts';
import { ESLintUtils, TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import { meta } from './common/named-callback.const.ts';
import type { MessageIds, Options } from './common/named-callback.type.ts';

type Call = TSESTree.CallExpression | TSESTree.NewExpression;

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/named-callback#readme'
);

/** `run` in `run()` and `this.zone.run()`; `undefined` when the callee has no fixed name. */
const calleeName = (callee: TSESTree.Expression): string | undefined => {
  if (callee.type === TSESTree.AST_NODE_TYPES.Identifier) return callee.name;

  if (callee.type !== TSESTree.AST_NODE_TYPES.MemberExpression) return undefined;

  if (callee.computed) return undefined;

  return callee.property.name;
};

const statementCount = (argument: TSESTree.CallExpressionArgument): number => {
  const isArrow = argument.type === TSESTree.AST_NODE_TYPES.ArrowFunctionExpression;
  const isFunction = isArrow || argument.type === TSESTree.AST_NODE_TYPES.FunctionExpression;

  if (!isFunction) return 0;

  const { body } = argument;

  if (body.type !== TSESTree.AST_NODE_TYPES.BlockStatement) return 0;

  return body.body.length;
};

export default createRule<Options, MessageIds>({
  name: 'named-callback',
  meta,
  create(context, [{ ignoreCallees }]) {
    const ignored = new Set<string | undefined>(ignoreCallees);
    let isTestCode: boolean | undefined;

    const checkCall = (node: Call): void => {
      const name = calleeName(node.callee);
      const isIgnored = ignored.has(name);

      if (isIgnored) return;

      for (const argument of node.arguments) {
        const count = statementCount(argument);

        if (count < 2) continue;

        // The globs of a config start at its own folder, so a config inside `apps/shop-e2e/` cannot exempt that folder.
        // The lookup reads the disk, so it waits for the first long callback.
        isTestCode ??= TEST_FOLDER.test(workspacePath(context.filename, context.cwd));

        if (isTestCode) return;

        const data = { count };

        context.report({ node: argument, messageId: 'longCallback', data });
      }
    };

    const listeners: TSESLint.RuleListener = { CallExpression: checkCall, NewExpression: checkCall };

    return listeners;
  }
});
