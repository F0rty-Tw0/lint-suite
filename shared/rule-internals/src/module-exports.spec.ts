import { join } from 'node:path';

import { buildWorkspace, writeFiles } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { describe, expect, it } from 'vitest';

import { exportOrigin, exportedNames } from './module-exports.ts';

describe('FEATURE: exports of a module', () => {
  describe('GIVEN a barrel that an editor session has read', () => {
    it('WHEN the barrel changes THEN the new origin is found', () => {
      const root = buildWorkspace({
        'index.ts': "export { total } from './first.ts';",
        'first.ts': 'export const total = 1;',
        'second-file.ts': 'export const total = 2;'
      });
      const barrel = join(root, 'index.ts');
      const before = exportOrigin(barrel, ['total'])?.file;

      writeFiles(root, { 'index.ts': "export { total } from './second-file.ts';" });

      const after = exportOrigin(barrel, ['total'])?.file;

      expect([before, after]).toStrictEqual([join(root, 'first.ts'), join(root, 'second-file.ts')]);
    });
  });

  describe('GIVEN a barrel with its own names and export *', () => {
    const files = {
      'index.ts': "export * from './a.ts';\nexport const shared = 1;\nexport default 1;",
      'a.ts': "export * from './index.ts';\nexport const shared = 2;\nexport const other = 1;\nexport default 2;"
    };

    it('WHEN the names are listed THEN each one is there once, and the default export is its own', () => {
      const root = buildWorkspace(files);

      const names = exportedNames(join(root, 'index.ts'));

      expect(names).toStrictEqual(['shared', 'default', 'other']);
    });

    it('WHEN a name is in both THEN the own one wins', () => {
      const root = buildWorkspace(files);

      const origin = exportOrigin(join(root, 'index.ts'), ['shared']);

      expect(origin).toStrictEqual({ name: 'shared', file: join(root, 'index.ts'), isNamespace: false });
    });
  });

  describe('GIVEN a barrel with two export * that hold the same name', () => {
    it('WHEN the name is asked for THEN the first one wins', () => {
      const root = buildWorkspace({
        'index.ts': "export * from './a.ts';\nexport * from './b.ts';",
        'a.ts': 'export const total = 1;',
        'b.ts': 'export const total = 2;'
      });

      const origin = exportOrigin(join(root, 'index.ts'), ['total']);

      expect(origin?.file).toBe(join(root, 'a.ts'));
    });
  });

  describe('GIVEN a barrel that only passes on a file with a default export', () => {
    it('WHEN the default export is asked for THEN there is none', () => {
      const root = buildWorkspace({ 'index.ts': "export * from './a.ts';", 'a.ts': 'export default 1;' });

      const origin = exportOrigin(join(root, 'index.ts'), ['default']);

      expect(origin).toBeUndefined();
    });
  });

  describe('GIVEN an exported namespace', () => {
    const files = { 'index.ts': "export * as ns from './a.ts';", 'a.ts': 'export const total = 1;' };

    it('WHEN a member is read THEN the origin is the file of the member', () => {
      const root = buildWorkspace(files);

      const origin = exportOrigin(join(root, 'index.ts'), ['ns', 'total', 'toFixed']);

      expect(origin).toStrictEqual({ name: 'ns.total', file: join(root, 'a.ts'), isNamespace: false });
    });

    it('WHEN nothing is read from it THEN the origin is the whole module', () => {
      const root = buildWorkspace(files);

      const origin = exportOrigin(join(root, 'index.ts'), ['ns']);

      expect(origin).toStrictEqual({ name: 'ns', file: join(root, 'a.ts'), isNamespace: true });
    });
  });

  describe('GIVEN an empty path', () => {
    it('WHEN the origin is asked for THEN there is none', () => {
      const origin = exportOrigin('/not-there.ts', []);

      expect(origin).toBeUndefined();
    });
  });
});
