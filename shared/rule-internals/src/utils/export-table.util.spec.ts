import { describe, expect, it } from 'vitest';

import type { ExportTable, ExportedName } from '../common/module-exports.type.ts';
import { exportTableOf } from './export-table.util.ts';

const tableOf = (text: string): ExportTable => exportTableOf(text, '/workspace/index.ts');

const firstName = (text: string): ExportedName | undefined => tableOf(text).names[0];

const RE_EXPORTS: [string, string, string | null][] = [
  ["export { a } from './a';", 'a', 'a'],
  ["export { a as b } from './a';", 'b', 'a'],
  ["export type { a } from './a';", 'a', 'a'],
  ["export { default } from './a';", 'default', 'default'],
  ["export * as ns from './a';", 'ns', null],
  ["import { a } from './a'; export { a };", 'a', 'a'],
  ["import { a as b } from './a'; export { b as c };", 'c', 'a'],
  ["import a from './a'; export { a };", 'a', 'default'],
  ["import * as ns from './a'; export { ns };", 'ns', null],
  ["import a from './a'; export default a;", 'default', 'default']
];

describe('FEATURE: export table', () => {
  describe('GIVEN a file that declares what it exports', () => {
    it('WHEN it lists and assigns them THEN each one is there', () => {
      const table = tableOf('const a = 1;\nexport { a, a as b };\nexport const c = 1;\nexport default a;');

      expect(table.names.map(({ name }) => name)).toStrictEqual(['a', 'b', 'c', 'default']);
    });

    it('WHEN the default export is a value THEN it has no source', () => {
      const exported = firstName('export default 1;');

      expect(exported).toStrictEqual({ name: 'default', from: null });
    });

    it('WHEN a name is declared THEN it has no source', () => {
      const exported = firstName("import './a'; export const a = 1;");

      expect(exported).toStrictEqual({ name: 'a', from: null });
    });
  });

  describe('GIVEN a file that exports names of another file', () => {
    it.each(RE_EXPORTS)('WHEN the text is "%s" THEN "%s" comes from "%s"', (text, name, original) => {
      const from = { source: './a', name: original };

      const exported = firstName(text);

      expect(exported).toStrictEqual({ name, from });
    });
  });

  describe('GIVEN a file with export *', () => {
    it('WHEN it is read THEN the sources are in their order', () => {
      const table = tableOf("export * from './a';\nexport type * from './b';");

      expect(table).toStrictEqual({ names: [], stars: ['./a', './b'] });
    });
  });
});
