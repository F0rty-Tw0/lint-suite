import ts from 'typescript';
import type { CompilerOptions } from 'typescript';
import { describe, expect, it } from 'vitest';

import { aliasBarrels } from './alias-barrels.util.ts';

const PATHS: Record<string, string[]> = {
  '@shop/orders': ['./orders/index.ts'],
  '@shop/env': ['./env.ts'],
  '@app/*': ['./src/app/*/index.ts']
};

const parsedOptions = (compilerOptions: unknown): CompilerOptions => {
  const config = { compilerOptions, files: ['main.ts'] };
  const { options } = ts.parseJsonConfigFileContent(config, ts.sys, '/shop');

  return options;
};

describe('FEATURE: barrels with a tsconfig alias', () => {
  describe('GIVEN a tsconfig with paths', () => {
    it.each<[string, unknown, string]>([
      ['with baseUrl', { baseUrl: './libs', paths: PATHS }, '/shop/libs/orders/index.ts'],
      ['without baseUrl', { paths: PATHS }, '/shop/orders/index.ts']
    ])('WHEN it is %s THEN only the index.ts of an alias without * is listed', (_name, compilerOptions, expected) => {
      const options = parsedOptions(compilerOptions);
      const barrels = aliasBarrels(options);

      expect([...barrels]).toStrictEqual([expected]);
    });
  });

  describe('GIVEN compiler options without a folder for paths', () => {
    it.each<[string, CompilerOptions]>([
      ['no paths', {}],
      ['paths', { paths: PATHS }]
    ])('WHEN they have %s THEN nothing is listed', (_name, options) => {
      const barrels = aliasBarrels(options);

      expect([...barrels]).toStrictEqual([]);
    });
  });
});
