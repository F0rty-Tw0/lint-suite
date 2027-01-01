import { withoutTypeWrapper } from '@lint-suite/rule-internals/utils/type-wrapper.util.ts';
import { TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import { constantValueOf } from './constant.util.ts';
import { lastNameOf } from './last-name.util.ts';

/** The `new Request()` that `input` is or names. */
export const newRequestOf = (input: TSESTree.Node, sourceCode: Readonly<TSESLint.SourceCode>): TSESTree.NewExpression | null => {
  const value = withoutTypeWrapper(input);

  if (value.type === TSESTree.AST_NODE_TYPES.NewExpression) {
    const className = lastNameOf(value.callee);

    return className === 'Request' ? value : null;
  }

  const constantValue = constantValueOf(value, sourceCode);

  if (constantValue === null) return null;

  return newRequestOf(constantValue, sourceCode);
};
