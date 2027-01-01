import assert from 'node:assert/strict';

import { parse } from 'postcss-scss';
import { describe, it } from 'vitest';

import { extendedClasses } from './extended-classes.util.ts';

const extendCases: [string, string[]][] = [
  ['.btn', ['btn']],
  ['.btn, .link', ['btn', 'link']],
  ['.btn !optional', ['btn']],
  ['.btn!optional', ['btn']],
  ['.btn !OPTIONAL', ['btn']],
  ['%btn', []],
  ['.btn-#{$size}', []]
];

describe('FEATURE: the classes that a stylesheet extends', (): void => {
  describe('GIVEN a stylesheet with one @extend', (): void => {
    it.for(extendCases)('WHEN it reads "%s" THEN the classes are %j', ([params, expected]): void => {
      const root = parse(`.a { @extend ${params}; }`);

      assert.deepEqual(extendedClasses(root), new Set(expected));
    });
  });

  describe('GIVEN a stylesheet without @extend', (): void => {
    it('WHEN it is read THEN there are none', (): void => {
      assert.deepEqual(extendedClasses(parse('.a { color: red; }')), new Set());
    });
  });
});
