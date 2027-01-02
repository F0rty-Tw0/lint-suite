import { programOf } from '@lint-suite/rule-test-support/utils/parsed-program.spec.util.ts';
import { AST_NODE_TYPES } from '@typescript-eslint/utils';
import { describe, expect, it } from 'vitest';

import { moduleName } from './module-name.util.ts';

const localNames = (code: string): string[] => {
  const { body } = programOf(code);
  const exports = body.filter((statement) => statement.type === AST_NODE_TYPES.ExportNamedDeclaration);

  return exports.flatMap(({ specifiers }) => specifiers.map(({ local }) => moduleName(local)));
};

describe('FEATURE: module name', () => {
  describe('GIVEN an export with braces', () => {
    it.each([
      ["export { a } from './a';", 'a'],
      ["export { 'a b' as a } from './a';", 'a b']
    ])('WHEN it is "%s" THEN the name is "%s"', (code, expected) => {
      const names = localNames(code);

      expect(names).toStrictEqual([expected]);
    });
  });
});
