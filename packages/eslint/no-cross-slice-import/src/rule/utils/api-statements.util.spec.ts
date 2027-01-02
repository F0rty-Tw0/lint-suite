import { literalText } from '@lint-suite/rule-internals/utils/literal-text.util.ts';
import { programOf } from '@lint-suite/rule-test-support/utils/parsed-program.spec.util.ts';
import { describe, expect, it } from 'vitest';

import { listedExports, statementProblem, statementSource, takenNames } from './api-statements.util.ts';

const PROBLEMS: [string, string | undefined][] = [
  ["export * from './a';", 'apiExportAll'],
  ["import * as a from './a';", 'apiExportAll'],
  ["import a, * as b from './a';", 'apiExportAll'],
  ["import { listed } from './a';", undefined],
  ["import { a as listed } from './a';", undefined],
  ["import { listed as a } from './a';", 'apiNotReExport'],
  ["import { listed, a } from './a';", 'apiNotReExport'],
  ["import './a';", 'apiNotReExport'],
  ["export { a } from './a';", undefined],
  ["export {} from './a';", 'apiNotReExport'],
  ['export {};', undefined],
  ['export { a };', undefined],
  ['export const a = 1;', 'apiNotReExport'],
  ['export default 1;', 'apiNotReExport']
];

const SOURCES: [string, string | undefined][] = [
  ["import { a } from './a';", './a'],
  ["export { a } from './a';", './a'],
  ["export * from './a';", './a'],
  ["import a = require('./a');", './a'],
  ["export import a = require('./a');", './a'],
  ['import a = b.c;', undefined],
  ['export { a };', undefined],
  ["const a = await import('./a');", undefined]
];

const TAKEN: [string, string[]][] = [
  ["import a, { b as c } from './a';", ['default', 'b']],
  ["export { a as b, default as c } from './a';", ['a', 'default']],
  ['export { a };', []],
  ["export * from './a';", []]
];

describe('FEATURE: statements of an API index', () => {
  describe('GIVEN a statement and the listed names', () => {
    it.each(PROBLEMS)('WHEN it is "%s" THEN its problem is %s', (code, expected) => {
      const problems = programOf(code).body.map((statement) => statementProblem(statement, new Set(['listed'])));

      expect(problems).toStrictEqual([expected]);
    });
  });

  describe('GIVEN a statement', () => {
    it.each(SOURCES)('WHEN it is "%s" THEN its source is %s', (code, expected) => {
      const sources = programOf(code).body.map((statement) => literalText(statementSource(statement)));

      expect(sources).toStrictEqual([expected]);
    });

    it.each(TAKEN)('WHEN it is "%s" THEN it takes %j', (code, expected) => {
      const { body } = programOf(code);

      const names = body.flatMap(takenNames).map(({ name }) => name);

      expect(names).toStrictEqual(expected);
    });
  });

  describe('GIVEN a file with exports', () => {
    it('WHEN its listed names are read THEN they are the local ones, without those of another file', () => {
      const { body } = programOf("export { a as b, c };\nexport { d } from './d';\nexport const e = 1;");

      const names = listedExports(body);

      expect([...names]).toStrictEqual(['a', 'c']);
    });
  });
});
