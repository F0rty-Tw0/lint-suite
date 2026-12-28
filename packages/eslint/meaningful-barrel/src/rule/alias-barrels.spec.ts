import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterAll, describe, expect, it, onTestFinished, vi } from 'vitest';

import { isAliasBarrel } from './alias-barrels.ts';

const directory = mkdtempSync(join(tmpdir(), 'lint-suite-alias-barrels-'));

afterAll(() => {
  rmSync(directory, { force: true, recursive: true });
});

const ALIASED = '{ "compilerOptions": { "paths": { "@shop/orders": ["./src/orders/index.ts"] } } }';
const COMMENTED = `{
  // the public barrels
  "compilerOptions": { "paths": { "@shop/orders": ["./src/orders/index.ts"], } },
}`;
const UNCLOSED = '{ "compilerOptions": { "paths": { "@shop/orders": ["./src/orders/index.ts"]';

const withOptions = (compilerOptions: unknown): string => JSON.stringify({ compilerOptions });

const withPaths = (paths: unknown): string => withOptions({ paths });

const pathsBelowSrc = { '@shop/orders': ['orders/index.ts'] };
const withBaseUrl = withOptions({ baseUrl: './src', paths: pathsBelowSrc });

const newFolder = (): string => mkdtempSync(join(directory, 'case-'));

const barrelIn = (folder: string): string => join(folder, 'src', 'orders', 'index.ts');

describe('FEATURE: barrels named by a tsconfig alias', () => {
  describe('GIVEN one tsconfig above src/orders/index.ts', () => {
    it.each<[string, boolean, string, string]>([
      ['an alias to the barrel', true, 'tsconfig.json', ALIASED],
      ['an alias in tsconfig.base.json', true, 'tsconfig.base.json', ALIASED],
      ['a comment and trailing commas', true, 'tsconfig.json', COMMENTED],
      ['a wildcard before the index file', true, 'tsconfig.json', withPaths({ '@shop/*': ['./src/*/index.ts'] })],
      ['a target below baseUrl', true, 'tsconfig.json', withBaseUrl],
      ['a target with backslashes', true, 'tsconfig.json', withPaths({ '@shop/orders': ['.\\src\\orders\\index.ts'] })],
      ['a target that is no string', true, 'tsconfig.json', withPaths({ '@shop/orders': [1, './src/orders/index.ts'] })],
      ['a target without the extension', true, 'tsconfig.json', withPaths({ '@shop/orders': ['./src/orders/index'] })],
      ['a wildcard before an index without the extension', true, 'tsconfig.json', withPaths({ '@shop/*': ['./src/*/index'] })],
      ['another barrel without the extension', false, 'tsconfig.json', withPaths({ '@shop/users': ['./src/users/index'] })],
      ['a wildcard for any file', false, 'tsconfig.json', withPaths({ '@/*': ['./src/*'] })],
      ['a target without the file name', false, 'tsconfig.json', withPaths({ '@shop/orders': ['./src/orders'] })],
      ['an alias to another barrel', false, 'tsconfig.json', withPaths({ '@shop/users': ['./src/users/index.ts'] })],
      ['no paths', false, 'tsconfig.json', '{ "compilerOptions": { "strict": true } }'],
      ['paths that is no object', false, 'tsconfig.json', withPaths(1)],
      ['a target list that is no array', false, 'tsconfig.json', withPaths({ '@shop/orders': './src/orders/index.ts' })],
      ['missing closing braces', false, 'tsconfig.json', UNCLOSED]
    ])('WHEN it has %s THEN isAliasBarrel is %s', (_name, expected, file, text) => {
      const root = newFolder();

      writeFileSync(join(root, file), text);

      const isAliased = isAliasBarrel(barrelIn(root));

      expect(isAliased).toBe(expected);
    });
  });

  describe('GIVEN an alias to ./src/orders/index without the extension', () => {
    it.each<[string, boolean]>([
      ['index.ts', true],
      ['index.tsx', true],
      ['index.js', true],
      ['index.jsx', true],
      ['index.mts', false],
      ['index.cjs', false]
    ])('WHEN the barrel is %s THEN isAliasBarrel is %s', (name, expected) => {
      const root = newFolder();

      writeFileSync(join(root, 'tsconfig.json'), withPaths({ '@shop/orders': ['./src/orders/index'] }));

      const isAliased = isAliasBarrel(join(root, 'src', 'orders', name));

      expect(isAliased).toBe(expected);
    });
  });

  describe('GIVEN a nearer tsconfig without paths', () => {
    it('WHEN a folder above names the barrel THEN it is an alias barrel', () => {
      const root = newFolder();

      mkdirSync(join(root, 'src'));
      writeFileSync(join(root, 'tsconfig.json'), ALIASED);
      writeFileSync(join(root, 'src', 'tsconfig.json'), '{}');

      const isAliased = isAliasBarrel(barrelIn(root));

      expect(isAliased).toBe(true);
    });
  });

  describe('GIVEN a tsconfig that gains an alias', () => {
    it('WHEN 10 seconds have passed THEN the new alias is seen', () => {
      const root = newFolder();
      const tsconfig = join(root, 'tsconfig.json');
      const barrel = barrelIn(root);

      vi.useFakeTimers();
      onTestFinished(() => {
        vi.useRealTimers();
      });
      writeFileSync(tsconfig, '{}');

      const before = isAliasBarrel(barrel);

      writeFileSync(tsconfig, ALIASED);

      const cached = isAliasBarrel(barrel);

      vi.advanceTimersByTime(10_001);

      const after = isAliasBarrel(barrel);

      expect([before, cached, after]).toStrictEqual([false, false, true]);
    });
  });
});
