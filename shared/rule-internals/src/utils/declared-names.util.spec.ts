import { ScriptTarget, createSourceFile } from 'typescript';
import { describe, expect, it } from 'vitest';

import { declaredExports } from './declared-names.util.ts';

const DECLARATIONS: [string, string[]][] = [
  ['export const a = 1, b = 2;', ['a', 'b']],
  ['export const { a, b: [c, , d] } = value;', ['a', 'c', 'd']],
  ['export function a() {}', ['a']],
  ['export class A {}', ['A']],
  ['export interface A {}', ['A']],
  ['export type A = string;', ['A']],
  ['export enum A {}', ['A']],
  ['export declare namespace A {}', ['A']],
  ["export import a = require('./a');", ['a']],
  ['export default class A {}', ['default']],
  ['const a = 1;', []],
  ['function a() {}', []],
  ['export { a };', []]
];

describe('FEATURE: declared exports', () => {
  describe('GIVEN a statement', () => {
    it.each(DECLARATIONS)('WHEN it is "%s" THEN it exports %j', (text, expected) => {
      const { statements } = createSourceFile('/workspace/a.ts', text, ScriptTarget.Latest);

      const names = statements.flatMap(declaredExports);

      expect(names).toStrictEqual(expected);
    });
  });
});
