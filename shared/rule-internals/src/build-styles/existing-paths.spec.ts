import assert from 'node:assert/strict';
import { join } from 'node:path';

import { buildWorkspace, pathsBelow } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { describe, it } from 'vitest';

import { existingPaths } from './existing-paths.ts';

const FILES = {
  'src/a.scss': '',
  'apps/shop/src/a.scss': '',
  'apps/shop/src/b.scss': '',
  'node_modules/kit/src/a.scss': '',
  'apps/shop/node_modules/kit/src/a.scss': '',
  'dist/apps/shop/theme.css': '',
  'node_modules/scss/_a.scss': '',
  'scss/_a.scss': '',
  'apps/shop/scss/_a.scss': '',
  'apps/shop/node_modules/scss/_a.scss': ''
};

const cases: [string, string[]][] = [
  ['src/a.scss', ['src/a.scss', 'apps/shop/src/a.scss']],
  ['./src/b.scss', ['apps/shop/src/b.scss']],
  ['kit/src/a.scss', ['node_modules/kit/src/a.scss', 'apps/shop/node_modules/kit/src/a.scss']],
  ['src/absent.scss', []],
  ['src', []],
  ['', []],
  ['src/a.scss\0', []]
];

describe('FEATURE: the existing paths of build settings', (): void => {
  describe('GIVEN a project below the workspace root', (): void => {
    it.each(cases)('WHEN a style is %j THEN every file it names is found', (path, expected): void => {
      const root = buildWorkspace(FILES);
      const { styles } = existingPaths({ styles: [path], includePaths: [] }, root, join(root, 'apps/shop'));

      assert.deepEqual(new Set(pathsBelow(root, styles)), new Set(expected));
    });

    const placeholders: [string, string][] = [
      ['{projectRoot}/src/a.scss', 'apps/shop/src/a.scss'],
      ['{workspaceRoot}/src/a.scss', 'src/a.scss'],
      ['dist/{projectRoot}/theme.css', 'dist/apps/shop/theme.css'],
      ['{workspaceRoot}/dist/{projectRoot}/theme.css', 'dist/apps/shop/theme.css']
    ];

    it.each(placeholders)('WHEN a style is %s THEN only %s is found', (path, expected): void => {
      const root = buildWorkspace(FILES);
      const { styles } = existingPaths({ styles: [path], includePaths: [] }, root, join(root, 'apps/shop'));

      assert.deepEqual(new Set(pathsBelow(root, styles)), new Set([expected]));
    });

    it('WHEN the project is the workspace root THEN its placeholder is that folder', (): void => {
      const root = buildWorkspace(FILES);
      const { styles } = existingPaths({ styles: ['{projectRoot}/src/a.scss'], includePaths: [] }, root, root);

      assert.deepEqual(new Set(styles), new Set([join(root, 'src/a.scss')]));
    });

    it('WHEN a style is an absolute path THEN it is used as it is', (): void => {
      const root = buildWorkspace(FILES);
      const file = join(root, 'src/a.scss');
      const { styles } = existingPaths({ styles: [file], includePaths: [] }, root, join(root, 'apps/shop'));

      assert.deepEqual(new Set(styles), new Set([file]));
    });

    it('WHEN an include path names several folders THEN all are found, the workspace root first', (): void => {
      const root = buildWorkspace(FILES);
      const declared = { styles: [], includePaths: ['scss', 'src/a.scss'] };
      const { includePaths } = existingPaths(declared, root, join(root, 'apps/shop'));

      assert.deepEqual(pathsBelow(root, includePaths), ['scss', 'apps/shop/scss', 'node_modules/scss', 'apps/shop/node_modules/scss']);
    });
  });
});
