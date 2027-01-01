import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterAll, beforeAll, describe, expect, it, onTestFinished, vi } from 'vitest';

import { isNamedByPackage, isPackageEntryPoint, isProjectFolder } from './package-entry-points.ts';

// Nx reads every package.json in the repository as a project, so these files are written to a temp folder.
const directory = mkdtempSync(join(tmpdir(), 'lint-suite-package-entry-points-'));

afterAll(() => {
  rmSync(directory, { force: true, recursive: true });
});

describe('FEATURE: package.json entry points', () => {
  describe('GIVEN a package.json whose exports change', () => {
    it('WHEN 10 seconds have passed THEN the new exports are used', () => {
      const root = join(directory, 'changing');
      const manifest = join(root, 'package.json');
      const file = join(root, 'a.ts');

      vi.useFakeTimers();
      onTestFinished(() => {
        vi.useRealTimers();
      });
      mkdirSync(root);
      writeFileSync(manifest, '{ "exports": "./b.ts" }');

      const before = isPackageEntryPoint(file);

      writeFileSync(manifest, '{ "exports": "./a.ts" }');
      vi.advanceTimersByTime(10_001);

      const after = isPackageEntryPoint(file);

      expect([before, after]).toStrictEqual([false, true]);
    });
  });

  describe('GIVEN a package.json that starts with a byte order mark', () => {
    it('WHEN the file it exports is checked THEN it is an entry point', () => {
      const root = join(directory, 'marked');

      mkdirSync(root);
      writeFileSync(join(root, 'package.json'), '\uFEFF{ "exports": "./a.ts" }');

      const isEntryPoint = isPackageEntryPoint(join(root, 'a.ts'));

      expect(isEntryPoint).toBe(true);
    });
  });

  describe('GIVEN a package.json that is not valid JSON', () => {
    it('WHEN a file beside it is checked THEN it is no entry point', () => {
      const root = join(directory, 'malformed');

      mkdirSync(root);
      writeFileSync(join(root, 'package.json'), '{ "exports": ');

      const isEntryPoint = isPackageEntryPoint(join(root, 'a.ts'));

      expect(isEntryPoint).toBe(false);
    });

    it('WHEN the index.ts beside it is checked THEN it is an entry point', () => {
      const root = join(directory, 'malformed-root');

      mkdirSync(root);
      writeFileSync(join(root, 'package.json'), '{ "exports": ');

      const isEntryPoint = isPackageEntryPoint(join(root, 'index.ts'));

      expect(isEntryPoint).toBe(true);
    });
  });

  describe('GIVEN a package.json that names built files', () => {
    const root = join(directory, 'named');

    beforeAll(() => {
      mkdirSync(root);
      writeFileSync(join(root, 'package.json'), '{ "exports": { "./cart": "./dist/cart/index.js" }, "main": "lib/index.js" }');
    });

    it.each<[string, boolean, string]>([
      ['the file as it is written', true, 'lib/index.js'],
      ['the source of a named file', true, 'src/cart/index.ts'],
      ['a file it does not name', false, 'src/orders/index.ts'],
      ['the index.ts beside it', false, 'index.ts']
    ])('WHEN %s is checked THEN isNamedByPackage is %s', (_name, expected, path) => {
      const isNamed = isNamedByPackage(join(root, path));

      expect(isNamed).toBe(expected);
    });

    it('WHEN the built file is checked as it is written THEN it is no entry point', () => {
      const isEntryPoint = isPackageEntryPoint(join(root, 'lib/index.js'));

      expect(isEntryPoint).toBe(false);
    });
  });

  describe('GIVEN a folder with one project file', () => {
    it.each<[string, boolean, string, string]>([
      ['a package.json', true, 'package.json', '{}'],
      ['a package.json that does not parse', false, 'package.json', '{ "exports": '],
      ['a project.json', true, 'project.json', '{}'],
      ['an ng-package.json', true, 'ng-package.json', '{}'],
      ['another file', false, 'tsconfig.json', '{}']
    ])('WHEN it holds %s THEN isProjectFolder is %s', (name, expected, file, text) => {
      const root = join(directory, name);

      mkdirSync(root);
      writeFileSync(join(root, file), text);

      const isProject = isProjectFolder(root);

      expect(isProject).toBe(expected);
    });
  });

  describe('GIVEN a folder below a package.json', () => {
    it('WHEN it holds no project file THEN it is no project folder', () => {
      const root = join(directory, 'parent');
      const child = join(root, 'src');

      mkdirSync(child, { recursive: true });
      writeFileSync(join(root, 'package.json'), '{}');

      const isProject = isProjectFolder(child);

      expect(isProject).toBe(false);
    });
  });

  describe('GIVEN a folder that becomes a project', () => {
    it('WHEN 10 seconds have passed THEN the new project file is seen', () => {
      const root = join(directory, 'growing');

      vi.useFakeTimers();
      onTestFinished(() => {
        vi.useRealTimers();
      });
      mkdirSync(root);

      const before = isProjectFolder(root);

      writeFileSync(join(root, 'project.json'), '{}');

      const cached = isProjectFolder(root);

      vi.advanceTimersByTime(10_001);

      const after = isProjectFolder(root);

      expect([before, cached, after]).toStrictEqual([false, false, true]);
    });
  });
});
