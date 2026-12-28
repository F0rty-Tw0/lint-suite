import { programOf } from '@lint-suite/rule-test-support/utils/parsed-program.spec.util.ts';
import { describe, expect, it } from 'vitest';

import { reExportsOf } from './barrel-statements.util.ts';

type Summary = [line: number, source: string, isAll: boolean];

const summariesOf = (code: string): Summary[] => {
  const { body } = programOf(code);
  const reExports = reExportsOf(body);

  return reExports.map(({ node, source, isAll }) => [node.loc.start.line, source, isAll]);
};

describe('FEATURE: re-exports of a barrel', () => {
  describe('GIVEN a file that only re-exports', () => {
    it('WHEN it names an export and passes on another file THEN both are listed in source order', () => {
      const summaries = summariesOf("export { a } from './a';\nexport * from './b';");

      expect(summaries).toStrictEqual([
        [1, './a', false],
        [2, './b', true]
      ]);
    });

    it('WHEN it imports a name and exports it later THEN only the import is listed', () => {
      const summaries = summariesOf("import { a } from './a';\nexport { a };");

      expect(summaries).toStrictEqual([[1, './a', false]]);
    });

    it('WHEN it imports a namespace and exports it later THEN the import passes on everything', () => {
      const summaries = summariesOf("import * as a from './a';\nexport { a };");

      expect(summaries).toStrictEqual([[1, './a', true]]);
    });
  });

  describe('GIVEN a file that does something else', () => {
    it.each<[string, string]>([
      ['a declaration', "export * from './a';\nexport const b = 1;"],
      ['an import that it does not export', "export * from './a';\nimport { b } from './b';"],
      ['no statement', '']
    ])('WHEN it has %s THEN the list is empty', (_name, code) => {
      const summaries = summariesOf(code);

      expect(summaries).toStrictEqual([]);
    });
  });
});
