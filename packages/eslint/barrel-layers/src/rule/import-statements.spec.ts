import { describe, expect, it } from 'vitest';

import type { ImportStatement } from './common/barrel-layers.type.ts';
import { importStatements } from './import-statements.ts';
import { listenedPaths } from './test/utils/listened-names.spec.util.ts';

const STATEMENTS: [string, string][] = [
  ["import { a as b, c } from './a';", 'value import a,c'],
  ["import type { A } from './a';", 'type import A'],
  ["import { type A } from './a';", 'value import A'],
  ["export { a as b } from './a';", 'value export b'],
  ["export type { A } from './a';", 'type export A'],
  ["export * from './a';", 'value export '],
  ["export type * from './a';", 'type export '],
  ["import('./a');", 'value dynamic-import '],
  ["let value: import('./a').A;", 'type dynamic-import '],
  ["import a = require('./a');", 'value require '],
  ["import type a = require('./a');", 'type require ']
];

const describeStatement = ({ kind, nodeKind, specifiers }: ImportStatement): string => {
  return `${kind} ${nodeKind} ${specifiers.join(',')}`;
};

const visited = (code: string): string[] => {
  return listenedPaths(code, (sourceCode, add) => {
    return importStatements(sourceCode, (statement) => {
      add([{ node: statement.sourceNode, path: [describeStatement(statement)] }]);
    });
  });
};

describe('FEATURE: import statements', () => {
  describe('GIVEN a statement with a source', () => {
    it.each(STATEMENTS)('WHEN it is "%s" THEN it is visited as "%s"', (code, expected) => {
      const statements = visited(code);

      expect(statements).toStrictEqual([expected]);
    });
  });

  describe('GIVEN a statement without a source', () => {
    it.each(['export const a = 1;', 'import a = ns.b;'])('WHEN it is "%s" THEN nothing is visited', (code) => {
      const statements = visited(code);

      expect(statements).toStrictEqual([]);
    });
  });
});
