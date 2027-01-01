import assert from 'node:assert/strict';

import { programOf } from '@lint-suite/rule-test-support/utils/parsed-program.spec.util.ts';
import { TSESTree } from '@typescript-eslint/utils';
import { describe, it } from 'vitest';

import { isTypeWrapper, withoutTypeWrapper } from './type-wrapper.util.ts';

const expressionOf = (code: string): TSESTree.Expression => {
  const [statement] = programOf(code).body;

  assert.ok(statement?.type === TSESTree.AST_NODE_TYPES.ExpressionStatement, 'the code must be one expression');

  return statement.expression;
};

describe('FEATURE: type wrappers', (): void => {
  describe('GIVEN an expression with a type around it', (): void => {
    it.each(['value as T', '<T>value', 'value satisfies T', 'value!', '(value as unknown as T)!'])(
      'WHEN it is %s THEN the value inside is found',
      (code): void => {
        const wrapped = expressionOf(code);
        const inner = withoutTypeWrapper(wrapped);

        assert.equal(isTypeWrapper(wrapped), true);
        assert.ok(inner.type === TSESTree.AST_NODE_TYPES.Identifier, 'the inner node must be the name');
        assert.equal(inner.name, 'value');
      }
    );
  });

  describe('GIVEN an expression without one of these types', (): void => {
    it.each(['value', 'value?.name', 'value<T>'])('WHEN it is %s THEN it stays as it is', (code): void => {
      const expression = expressionOf(code);

      assert.equal(isTypeWrapper(expression), false);
      assert.equal(withoutTypeWrapper(expression), expression);
    });
  });
});
