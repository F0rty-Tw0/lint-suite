import type { TSESLint } from '@typescript-eslint/utils';
import { describe, expect, it } from 'vitest';

import type { UsedName } from '../common/barrel-layers.type.ts';
import { listenedPaths } from '../test/utils/listened-names.spec.util.ts';
import { importSpecifiers, importedNames, reExportedNames } from './statement-names.util.ts';

const IMPORTS: [string, string[]][] = [
  ["import { a, b as c } from './a';", ['a', 'b']],
  ["import { 'a-b' as c } from './a';", ['a-b']],
  ["import a, { b } from './a';", ['default', 'b']],
  ["import * as ns from './a'; ns.a; ns.b.c;", ['a', 'b.c']],
  ["import './a';", []]
];

const EXPORTS: [string, string[]][] = [
  ["export { a, b as c } from './a';", ['a', 'b']],
  ["export { default } from './a';", ['default']],
  ["export { 'a-b' as c } from './a';", ['a-b']],
  ['export const a = 1;', []]
];

const membersOf = ({ members }: UsedName): UsedName[] => members?.() ?? [];

describe('FEATURE: names of a statement', () => {
  describe('GIVEN an import statement', () => {
    it.each(IMPORTS)('WHEN it is "%s" THEN it takes %j', (text, expected) => {
      const paths = listenedPaths(text, (sourceCode, add) => {
        const listeners: TSESLint.RuleListener = {
          ImportDeclaration(node): void {
            add(importedNames(sourceCode, node));
          }
        };

        return listeners;
      });

      expect(paths).toStrictEqual(expected);
    });

    it('WHEN the file reads from an imported name THEN its members are known', () => {
      const paths = listenedPaths("import { ns } from './a'; ns.a;", (sourceCode, add) => {
        const listeners: TSESLint.RuleListener = {
          ImportDeclaration(node): void {
            add(importedNames(sourceCode, node).flatMap(membersOf));
          }
        };

        return listeners;
      });

      expect(paths).toStrictEqual(['a']);
    });

    it('WHEN its specifiers are asked for THEN only the names in braces are there', () => {
      const paths = listenedPaths("import a, { b as c } from './a';", (_sourceCode, add) => {
        const listeners: TSESLint.RuleListener = {
          ImportDeclaration(node): void {
            add([{ node, path: importSpecifiers(node) }]);
          }
        };

        return listeners;
      });

      expect(paths).toStrictEqual(['b']);
    });
  });

  describe('GIVEN an export statement', () => {
    it.each(EXPORTS)('WHEN it is "%s" THEN it takes %j', (text, expected) => {
      const paths = listenedPaths(text, (_sourceCode, add) => {
        const listeners: TSESLint.RuleListener = {
          ExportNamedDeclaration(node): void {
            add(reExportedNames(node));
          }
        };

        return listeners;
      });

      expect(paths).toStrictEqual(expected);
    });
  });
});
