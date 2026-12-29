import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterAll, describe, expect, it } from 'vitest';

import { optionFolders, sourcePath, workspacePath } from './file-path.ts';

const PROJECT_FILES = [
  'test/shop/pnpm-workspace.yaml',
  'test/shop/package.json',
  'test/shop/libs/common/project.json',
  'test/shop/apps/web-e2e/package.json',
  'test/single/package.json'
];

const temporary = mkdtempSync(join(tmpdir(), 'lint-suite-file-path-'));

for (const path of PROJECT_FILES) {
  const file = join(temporary, path);

  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, '{}');
}

afterAll(() => {
  rmSync(temporary, { force: true, recursive: true });
});

const SHOP = 'test/shop';
const COMMON = 'test/shop/libs/common';

describe('FEATURE: paths that do not depend on the working directory', () => {
  describe('GIVEN a file in a project', () => {
    it.each([
      [SHOP, 'test/shop/libs/common/src/lib/date.util.ts', 'lib/date.util.ts'],
      [COMMON, 'test/shop/libs/common/src/lib/date.util.ts', 'lib/date.util.ts'],
      [SHOP, 'test/shop/libs/common/feature/order.guard.ts', 'feature/order.guard.ts'],
      [SHOP, 'test/shop/libs/utils/src/lib/date.ts', 'lib/date.ts'],
      [SHOP, 'test/shop/libs/orders/ui/row.ts', 'libs/orders/ui/row.ts']
    ])('WHEN ESLint runs in %s THEN %s is %s below its sources', (cwd, file, expected) => {
      const path = sourcePath(join(temporary, file), join(temporary, cwd));

      expect(path).toBe(expected);
    });

    it.each([
      [SHOP, 'test/shop/libs/common/src/a.ts', 'libs/common/src/a.ts'],
      [COMMON, 'test/shop/libs/common/src/a.ts', 'libs/common/src/a.ts'],
      [SHOP, 'test/shop/apps/web-e2e/src/a.ts', 'apps/web-e2e/src/a.ts'],
      ['test/single', 'test/single/src/a.ts', 'src/a.ts']
    ])('WHEN ESLint runs in %s THEN %s is %s below its workspace', (cwd, file, expected) => {
      const path = workspacePath(join(temporary, file), join(temporary, cwd));

      expect(path).toBe(expected);
    });
  });

  describe('GIVEN a path in a rule option', () => {
    it('WHEN the linted file is in a project THEN it may start at the project, the workspace and the working directory', () => {
      const cwd = join(temporary, 'loose');
      const folders = optionFolders(join(temporary, COMMON, 'src/a.ts'), cwd);

      expect(folders).toStrictEqual([join(temporary, COMMON), join(temporary, SHOP), cwd]);
    });

    it('WHEN the linted file is in no project THEN it starts at the working directory', () => {
      const cwd = join(temporary, 'loose');
      const folders = optionFolders('orders/a.ts', cwd);

      expect(folders).toStrictEqual([cwd]);
    });
  });

  describe('GIVEN a file in no project', () => {
    it('WHEN its path is relative THEN it starts at the working directory', () => {
      const path = workspacePath('orders/a.ts', join(temporary, 'loose'));

      expect(path).toBe('orders/a.ts');
    });
  });
});
