import assert from 'node:assert/strict';

import { programOf } from '@lint-suite/rule-test-support/utils/parsed-program.spec.util.ts';
import { TSESTree } from '@typescript-eslint/utils';
import { describe, it } from 'vitest';

import { literalText } from './literal-text.util.ts';

const valueOf = (code: string): TSESTree.Expression => {
  const [statement] = programOf(`void ${code};`).body;
  const isExpression = statement?.type === TSESTree.AST_NODE_TYPES.ExpressionStatement;

  assert.ok(isExpression && statement.expression.type === TSESTree.AST_NODE_TYPES.UnaryExpression, 'the code must be one value');

  return statement.expression.argument;
};

describe('FEATURE: text of a literal', (): void => {
  describe('GIVEN a literal with a fixed text', (): void => {
    it.each(["'./a.ts'", '`./a.ts`'])('WHEN it is %s THEN the text is known', (code): void => {
      assert.equal(literalText(valueOf(code)), './a.ts');
    });

    it.each(["''", '``'])('WHEN it is %s THEN the text is empty', (code): void => {
      assert.equal(literalText(valueOf(code)), '');
    });
  });

  describe('GIVEN a node without a fixed text', (): void => {
    it.each(['1', 'null', '/a/', 'name', '`./${name}.ts`'])('WHEN it is %s THEN nothing is known', (code): void => {
      assert.equal(literalText(valueOf(code)), undefined);
    });
  });

  describe('GIVEN no node', (): void => {
    it.each([[null], [undefined]])('WHEN it is %j THEN nothing is known', (node): void => {
      assert.equal(literalText(node), undefined);
    });
  });
});
