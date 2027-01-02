import type { TSESLint } from '@typescript-eslint/utils';
import { describe, expect, it } from 'vitest';

import { listenedPaths } from '../test/utils/listened-names.spec.util.ts';
import { dynamicImportNames, importTypeNames, namesReadFromVariable } from './used-names.util.ts';

const FROM_VARIABLE: [string, string[]][] = [
  ['ns.a;', ['a']],
  ['ns?.a;', ['a']],
  ["ns['a'];", ['a']],
  ['ns.a.b.c();', ['a.b.c']],
  ['ns.a; ns.b;', ['a', 'b']],
  ['ns[a];', []],
  ['ns.a[b];', ['a']],
  ['let value: ns.A;', ['A']],
  ['let value: typeof ns.a.b;', ['a.b']],
  ['class Value extends ns.A implements ns.B {}', ['A', 'B']],
  ['<ns.A />;', ['A']],
  ["const { a, b: c, 'd': e, [f]: g, ...rest } = ns;", ['a', 'b', 'd']],
  ['const copy = ns;', []],
  ['use(ns);', []],
  ['const { ns: other } = value;', []],
  ['((ns) => ns.a)(1);', []],
  ['other.ns.a;', []]
];

const DYNAMIC: [string, string[]][] = [
  ["const { a, b: c } = await import('./a');", ['a', 'b']],
  ["(await import('./a')).a.b;", ['a.b']],
  ["const ns = await import('./a'); ns.a;", ['a']],
  ["async () => { const ns = await import('./a'); return () => ns.a; };", ['a']],
  ["let ns; ns = await import('./a'); ns.a;", []],
  ["await import('./a');", []],
  ["import('./a').then((m) => m.a);", ['a']],
  ["import('./a').then(({ a }) => a);", ['a']],
  ["import('./a').then(function (m) { return m.a; });", ['a']],
  ["import('./a').then(() => 1);", []],
  ["import('./a').then(([a]) => a);", []],
  ["import('./a').then(show);", []],
  ["import('./a').then();", []],
  ["import('./a').catch((m) => m.a);", []],
  ["import('./a').then;", []],
  ["const later = import('./a');", []]
];

const TYPES: [string, string[]][] = [
  ["let value: import('./a').A;", ['A']],
  ["let value: import('./a').a.B;", ['a.B']],
  ["let value: typeof import('./a').a;", ['a']],
  ["let value: typeof import('./a');", []]
];

describe('FEATURE: used names', () => {
  describe('GIVEN a variable that holds a module', () => {
    it.each(FROM_VARIABLE)('WHEN the file has "%s" THEN it reads %j', (text, expected) => {
      const paths = listenedPaths(`import * as ns from './a';\n${text}`, (sourceCode, add) => {
        const listeners: TSESLint.RuleListener = {
          ImportDeclaration(node): void {
            add(namesReadFromVariable(sourceCode, node, 'ns'));
          }
        };

        return listeners;
      });

      expect(paths).toStrictEqual(expected);
    });

    it('WHEN no variable has the name THEN it reads nothing', () => {
      const paths = listenedPaths('other.a;', (sourceCode, add) => {
        const listeners: TSESLint.RuleListener = {
          Program(node): void {
            add(namesReadFromVariable(sourceCode, node, 'ns'));
          }
        };

        return listeners;
      });

      expect(paths).toStrictEqual([]);
    });
  });

  describe('GIVEN a dynamic import', () => {
    it.each(DYNAMIC)('WHEN the file has "%s" THEN it reads %j', (text, expected) => {
      const paths = listenedPaths(text, (sourceCode, add) => {
        const listeners: TSESLint.RuleListener = {
          ImportExpression(node): void {
            add(dynamicImportNames(sourceCode, node));
          }
        };

        return listeners;
      });

      expect(paths).toStrictEqual(expected);
    });
  });

  describe('GIVEN the type of an import', () => {
    it.each(TYPES)('WHEN the file has "%s" THEN it reads %j', (text, expected) => {
      const paths = listenedPaths(text, (_sourceCode, add) => {
        const listeners: TSESLint.RuleListener = {
          TSImportType(node): void {
            add(importTypeNames(node));
          }
        };

        return listeners;
      });

      expect(paths).toStrictEqual(expected);
    });
  });
});
