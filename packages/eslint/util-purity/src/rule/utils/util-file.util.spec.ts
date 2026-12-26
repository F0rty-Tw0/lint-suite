import assert from 'node:assert/strict';
import { join } from 'node:path';

import { afterAll, describe, expect, it, test } from 'vitest';

import { utilWorkspace } from '../test/utils/util-workspace.spec.util.ts';
import { isMisnamedUtilFile, isProductionUtilFile } from './util-file.util.ts';

const CWD = '/work/shop';

describe('FEATURE: isProductionUtilFile', () => {
  describe('GIVEN a production util file', () => {
    test.each([
      '/work/shop/orders/utils/a.util.ts',
      '/work/shop/utils/a.util.ts',
      '/work/shop/orders/utils/date/a.util.ts',
      '/work/shop/orders/utils/a.ts',
      '/work/shop/orders/a.util.ts',
      '/work/shop/orders/a.utils.ts',
      '/work/other/utils/a.ts',
      'C:\\p\\utils\\a.util.ts'
    ])('WHEN its path is %s THEN returns true', (filename) => {
      const isUtil = isProductionUtilFile(filename, CWD);

      assert.equal(isUtil, true);
    });
  });

  describe('GIVEN a util file that does not ship', () => {
    test.each([
      '/work/shop/test/utils/a.spec.util.ts',
      '/work/shop/testing/utils/a.util.ts',
      '/work/shop/orders/__mocks__/a.util.ts',
      '/work/shop/orders/utils/a.util.spec.ts',
      '/work/shop/orders/utils/index.ts',
      'C:\\p\\test\\utils\\a.util.ts'
    ])('WHEN its path is %s THEN returns false', (filename) => {
      const isUtil = isProductionUtilFile(filename, CWD);

      assert.equal(isUtil, false);
    });
  });

  describe('GIVEN a file that is not a util', () => {
    test('WHEN it sits outside utils THEN returns false', () => {
      const isUtil = isProductionUtilFile('/work/shop/orders/a.ts', CWD);

      assert.equal(isUtil, false);
    });

    test('WHEN only a folder above the working directory is named utils THEN returns false', () => {
      const isUtil = isProductionUtilFile('/home/utils/shop/orders/a.ts', '/home/utils/shop');

      assert.equal(isUtil, false);
    });

    test('WHEN it is no TypeScript file THEN returns false', () => {
      const isUtil = isProductionUtilFile('/work/shop/utils/a.js', CWD);

      assert.equal(isUtil, false);
    });
  });
});

describe('FEATURE: util files in a workspace', () => {
  describe('GIVEN a checkout below a folder named test', () => {
    const { root, dispose } = utilWorkspace();
    const projectFolder = join(root, 'libs/utils');

    afterAll(dispose);

    it.each([
      ['the workspace root', root],
      ['the project folder', projectFolder]
    ])('WHEN ESLint runs in %s THEN a *.util.ts file is checked', (_name, cwd) => {
      const isUtil = isProductionUtilFile(join(projectFolder, 'src/lib/a.util.ts'), cwd);

      expect(isUtil).toBe(true);
    });

    it.each([
      ['the workspace root', root],
      ['the project folder', projectFolder]
    ])('WHEN ESLint runs in %s THEN the folder of the project is no utils folder', (_name, cwd) => {
      const isMisnamed = isMisnamedUtilFile(join(projectFolder, 'src/lib/utils.module.ts'), cwd);

      expect(isMisnamed).toBe(false);
    });
  });
});

describe('FEATURE: isMisnamedUtilFile', () => {
  describe('GIVEN a production file below utils', () => {
    test.each<[string, boolean]>([
      ['/work/shop/utils/a.ts', true],
      ['/work/shop/utils/date/a.utils.ts', true],
      ['/work/shop/utils/a.util.ts', false],
      ['/work/shop/utils/src/common/a.type.ts', false],
      ['/work/shop/utils/common/a.type.ts', false],
      ['/work/shop/utils/date/common/a.const.ts', false],
      ['/work/shop/common/utils/a.ts', true],
      ['/work/shop/utils/index.ts', false]
    ])('WHEN its path is %s THEN returns %s', (filename, expected) => {
      const isMisnamed = isMisnamedUtilFile(filename, CWD);

      assert.equal(isMisnamed, expected);
    });
  });

  describe('GIVEN a file outside utils', () => {
    test('WHEN it is named *.utils.ts THEN returns false', () => {
      const isMisnamed = isMisnamedUtilFile('/work/shop/orders/a.utils.ts', CWD);

      assert.equal(isMisnamed, false);
    });
  });
});
