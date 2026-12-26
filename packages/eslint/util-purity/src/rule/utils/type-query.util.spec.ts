import assert from 'node:assert/strict';

import type { TSESLint } from '@typescript-eslint/utils';
import { describe, test } from 'vitest';

import { inspectGlobalScope } from '../test/utils/linted-scope.spec.util.ts';
import { isInTypeQuery } from './type-query.util.ts';

const areInTypeQuery = (scope: TSESLint.Scope.Scope): boolean[] => {
  return scope.through.map(({ identifier }) => isInTypeQuery(identifier));
};

describe('FEATURE: isInTypeQuery', () => {
  describe('GIVEN a reference to a global', () => {
    test.each<[string, boolean]>([
      ['type A = typeof process;', true],
      ['type A = typeof process.env.HOME;', true],
      ['const a = typeof process;', false],
      ['const a = process.env;', false]
    ])('WHEN the code is %s THEN returns %s', (code, expected) => {
      const results = inspectGlobalScope(code, areInTypeQuery);

      assert.deepEqual(results, [expected]);
    });
  });
});
