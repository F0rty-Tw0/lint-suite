import assert from 'node:assert/strict';

import { ASTUtils, TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';
import { describe, test } from 'vitest';

import { inspectGlobalScope } from '../test/utils/linted-scope.spec.util.ts';
import { isConstantCollection } from './constant-collection.util.ts';

const isNamesConstant = (globalScope: TSESLint.Scope.Scope): boolean => {
  const [moduleScope] = globalScope.childScopes;

  assert.ok(moduleScope);

  const variable = ASTUtils.findVariable(moduleScope, 'names');

  assert.ok(variable);

  const declarator = variable.defs[0]?.node;

  assert.ok(declarator?.type === TSESTree.AST_NODE_TYPES.VariableDeclarator);

  return isConstantCollection(declarator, variable.references);
};

describe('FEATURE: isConstantCollection', () => {
  describe('GIVEN a module-level declaration', () => {
    test.each<[string, boolean]>([
      [`const names = new Set(['a']); names.has('a');`, true],
      [`const names = new Set(['a']); new Map(names);`, true],
      [`const names = new Set(['a']); names.add('b');`, false],
      [`const names = new Set(['a']); const { add } = names;`, false],
      ['export const names: ReadonlySet<string> = new Set();', true],
      ['export const names: Set<string> = new Set();', false],
      ['const names = new WeakSet();', false],
      ['const names = [];', false],
      ['const { names } = new Set();', false]
    ])('WHEN the code is %s THEN returns %s', (code, expected) => {
      const isConstant = inspectGlobalScope(code, isNamesConstant);

      assert.equal(isConstant, expected);
    });
  });
});
