import ts from 'typescript';
import type { CompilerOptions } from 'typescript';
import { describe, expect, it } from 'vitest';

import { aliasBarrelMatcher } from './alias-barrels.util.ts';

const PATHS: Record<string, string[]> = {
  '@shop/orders': ['./orders/index.ts'],
  '@shop/env': ['./env.ts'],
  '@app/*': ['./src/app/*/index.ts'],
  '@books/*': ['./src/books/*'],
  '@shop/users': ['./users/index'],
  '@pages/*': ['./src/pages/*/index'],
  '@shop/appendix': ['./appendix']
};

const parsedOptions = (compilerOptions: unknown): CompilerOptions => {
  const config = { compilerOptions, files: ['main.ts'] };
  const { options } = ts.parseJsonConfigFileContent(config, ts.sys, '/shop');

  return options;
};

const FILES: [string, boolean][] = [
  ['orders/index.ts', true],
  ['src/app/cart/index.ts', true],
  ['src/app/cart/list/index.ts', true],
  ['src/app/index.ts', false],
  ['src/app/cart/total.ts', false],
  ['src/books/index.ts', false],
  ['env.ts', false],
  ['users/index.ts', true],
  ['users/index.tsx', false],
  ['src/pages/cart/index.ts', true],
  ['src/pages/index.ts', false],
  ['appendix.ts', false]
];

describe('FEATURE: barrels with a tsconfig alias', () => {
  describe('GIVEN a tsconfig with paths', () => {
    it.each(FILES)('WHEN the file is %s THEN the match is %s without baseUrl', (file, expected) => {
      const isBarrel = aliasBarrelMatcher(parsedOptions({ paths: PATHS }));

      expect(isBarrel(`/shop/${file}`)).toBe(expected);
    });

    it.each(FILES)('WHEN the file is %s THEN the match is %s below baseUrl', (file, expected) => {
      const isBarrel = aliasBarrelMatcher(parsedOptions({ baseUrl: './libs', paths: PATHS }));

      expect(isBarrel(`/shop/libs/${file}`)).toBe(expected);
    });
  });

  describe('GIVEN compiler options without a folder for paths', () => {
    it.each<[string, CompilerOptions]>([
      ['no paths', {}],
      ['paths', { paths: PATHS }]
    ])('WHEN they have %s THEN nothing matches', (_name, options) => {
      const isBarrel = aliasBarrelMatcher(options);

      expect(isBarrel('/shop/orders/index.ts')).toBe(false);
    });
  });
});
