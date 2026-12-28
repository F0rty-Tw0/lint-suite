import { describe, expect, it } from 'vitest';

import { manifestFiles, manifestTargets } from './manifest-targets.util.ts';

describe('FEATURE: files a package.json names', () => {
  describe('GIVEN a parsed package.json', () => {
    it.each<[string, unknown, string[]]>([
      ['exports', { exports: './src/api.ts' }, ['src/api.ts']],
      ['main without a leading ./', { main: 'src/main-api.ts' }, ['src/main-api.ts']],
      ['module', { module: './src/module.ts' }, ['src/module.ts']],
      ['types and typings', { types: './src/a.ts', typings: './src/b.ts' }, ['src/a.ts', 'src/b.ts']],
      ['none of the fields', { name: 'orders' }, []],
      ['a main that is no string', { main: 1 }, []]
    ])('WHEN it has %s THEN the named files are listed', (_name, manifest, expected) => {
      const targets = manifestTargets(manifest);

      expect(targets).toStrictEqual(expected);
    });

    it('WHEN it names a built file THEN that file is listed as written', () => {
      const files = manifestFiles({ main: './lib/index.js' });

      expect(files).toStrictEqual(['lib/index.js']);
    });

    it('WHEN it is no object THEN nothing is listed', () => {
      const targets = manifestTargets(null);

      expect(targets).toStrictEqual([]);
    });
  });
});
