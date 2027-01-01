import { workspacePath } from '@lint-suite/rule-internals/file-path.ts';
import { literalText } from '@lint-suite/rule-internals/utils/literal-text.util.ts';
import { ESLintUtils, TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import { SELECTOR_METHODS, TAG_METHOD, meta } from './common/no-component-tag-query.const.ts';
import type { MessageIds, Options } from './common/no-component-tag-query.type.ts';
import { constantText } from './utils/constant-text.util.ts';
import { customElementsIn, isCustomElement } from './utils/custom-element.util.ts';

const TEST_CODE =
  /(?:^|\/)(?:test|tests|testing|e2e|__tests__|__mocks__)\/|\.(?:spec|test|e2e|e2e-spec|stories|story|stub|mock|po|page-object)\.[^/]+$/;

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-component-tag-query#readme'
);

const methodName = (callee: TSESTree.Expression): string | undefined => {
  if (callee.type !== TSESTree.AST_NODE_TYPES.MemberExpression) return undefined;

  const { computed, property } = callee;

  if (computed) return literalText(property);

  return property.type === TSESTree.AST_NODE_TYPES.Identifier ? property.name : undefined;
};

const componentTags = (text: string, method: string): string[] => {
  if (method !== TAG_METHOD) return customElementsIn(text);

  const names = [text];

  return names.filter(isCustomElement);
};

export default createRule<Options, MessageIds>({
  name: 'no-component-tag-query',
  meta,
  create(context) {
    const { cwd, filename, sourceCode } = context;

    const listeners: TSESLint.RuleListener = {
      CallExpression(node): void {
        const method = methodName(node.callee);
        const [argument] = node.arguments;

        if (method === undefined || !argument) return;

        const takesSelector = SELECTOR_METHODS.includes(method);

        if (!takesSelector && method !== TAG_METHOD) return;

        const text = constantText(argument, sourceCode);

        if (text === undefined) return;

        const tags = componentTags(text, method);

        if (tags.length === 0) return;

        const isTestCode = TEST_CODE.test(workspacePath(filename, cwd));

        if (isTestCode) return;

        for (const tag of tags) {
          const data = { tag };

          context.report({ node: argument, messageId: 'componentTagQuery', data });
        }
      }
    };

    return listeners;
  }
});
