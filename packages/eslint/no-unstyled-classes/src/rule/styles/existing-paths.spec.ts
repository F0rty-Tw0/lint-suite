import assert from 'node:assert/strict';
import { join, relative } from 'node:path';

import { test } from 'vitest';

import { buildWorkspace } from '../test/utils/build-workspace.spec.util.ts';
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

const foundIn = (root: string, paths: string[]): string[] => {
  return paths.map((path) => relative(root, path).replaceAll('\\', '/'));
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

test.each(cases)('the style %j is every file it names', (path, expected) => {
  const root = buildWorkspace(FILES);
  const { styles } = existingPaths({ styles: [path], includePaths: [] }, root, join(root, 'apps/shop'));

  assert.deepEqual(new Set(foundIn(root, styles)), new Set(expected));
});

const placeholders: [string, string][] = [
  ['{projectRoot}/src/a.scss', 'apps/shop/src/a.scss'],
  ['{workspaceRoot}/src/a.scss', 'src/a.scss'],
  ['dist/{projectRoot}/theme.css', 'dist/apps/shop/theme.css'],
  ['{workspaceRoot}/dist/{projectRoot}/theme.css', 'dist/apps/shop/theme.css']
];

test.each(placeholders)('%s names only %s', (path, expected) => {
  const root = buildWorkspace(FILES);
  const { styles } = existingPaths({ styles: [path], includePaths: [] }, root, join(root, 'apps/shop'));

  assert.deepEqual(new Set(foundIn(root, styles)), new Set([expected]));
});

test('a placeholder of a project at the workspace root is the workspace root', () => {
  const root = buildWorkspace(FILES);
  const { styles } = existingPaths({ styles: ['{projectRoot}/src/a.scss'], includePaths: [] }, root, root);

  assert.deepEqual(new Set(styles), new Set([join(root, 'src/a.scss')]));
});

test('an absolute path is used as it is', () => {
  const root = buildWorkspace(FILES);
  const file = join(root, 'src/a.scss');
  const { styles } = existingPaths({ styles: [file], includePaths: [] }, root, join(root, 'apps/shop'));

  assert.deepEqual(new Set(styles), new Set([file]));
});

test('an include path is every folder it names, the workspace root first', () => {
  const root = buildWorkspace(FILES);
  const declared = { styles: [], includePaths: ['scss', 'src/a.scss'] };
  const { includePaths } = existingPaths(declared, root, join(root, 'apps/shop'));

  assert.deepEqual(foundIn(root, includePaths), ['scss', 'apps/shop/scss', 'node_modules/scss', 'apps/shop/node_modules/scss']);
});
