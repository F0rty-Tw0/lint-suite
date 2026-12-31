import assert from 'node:assert/strict';
import { join, relative } from 'node:path';

import { test } from 'vitest';

import { buildWorkspace } from '../test/utils/build-workspace.spec.util.ts';
import { buildStyles } from './build-styles.ts';

const optionsOf = (name: string): string => {
  return `"styles": ["${name}.scss"], "stylePreprocessorOptions": { "includePaths": ["scss/${name}"] }`;
};

const projectOf = (name: string): string => `{ "targets": { "build": { "options": { ${optionsOf(name)} } } } }`;

const FILES = {
  'a.scss': '',
  'b.scss': '',
  'scss/a/_x.scss': '',
  'scss/b/_x.scss': '',
  'scss/c/_x.scss': ''
};

const MANIFESTS = {
  'nx.json': '{}',
  'apps/b/project.json': projectOf('b'),
  'apps/a/project.json': projectOf('a'),
  'libs/c/project.json': projectOf('c'),
  'libs/ui/project.json': '{ "projectType": "library" }'
};

const pathsBelow = (root: string, paths: string[]): string[] => {
  return paths.map((path) => relative(root, path).replaceAll('\\', '/'));
};

test('an app has its own styles and include paths', () => {
  const root = buildWorkspace({ ...FILES, ...MANIFESTS });
  const { styles, includePaths } = buildStyles(join(root, 'apps/b/src/x.html'));

  assert.deepEqual(pathsBelow(root, styles), ['b.scss']);
  assert.deepEqual(pathsBelow(root, includePaths), ['scss/b']);
});

test('a library has those of every project with styles, sorted by folder', () => {
  const root = buildWorkspace({ ...FILES, ...MANIFESTS });
  const { styles, includePaths } = buildStyles(join(root, 'libs/ui/src/x.html'));

  assert.deepEqual(pathsBelow(root, styles), ['a.scss', 'b.scss']);
  assert.deepEqual(pathsBelow(root, includePaths), ['scss/a', 'scss/b']);
});

const ANGULAR = `{ "projects": {
  "site": { "root": "", "architect": { "build": { "options": { ${optionsOf('a')} } } } },
  "admin": { "root": "projects/admin", "architect": { "build": { "options": { ${optionsOf('b')} } } } },
  "ui": { "root": "projects/ui", "projectType": "library" }
} }`;

const angularCases: [string, string[]][] = [
  ['src/x.html', ['a.scss']],
  ['projects/admin/src/x.html', ['b.scss']],
  ['projects/ui/src/x.html', ['a.scss', 'b.scss']]
];

test.each(angularCases)('the nearest entry of an angular.json is the project of %s', (path, expected) => {
  const root = buildWorkspace({ ...FILES, 'package.json': '{}', 'angular.json': ANGULAR, 'projects/ui/package.json': '{}' });
  const { styles } = buildStyles(join(root, path));

  assert.deepEqual(pathsBelow(root, styles), expected);
});

test('a library with a package.json inside an Angular CLI workspace knows a project that angular.json does not list', () => {
  const root = buildWorkspace({
    ...FILES,
    'angular.json': '{ "projects": {} }',
    'apps/a/project.json': projectOf('a'),
    'libs/ui/package.json': '{ "nx": { "projectType": "library" } }'
  });
  const { styles } = buildStyles(join(root, 'libs/ui/x.html'));

  assert.deepEqual(pathsBelow(root, styles), ['a.scss']);
});

test('the workspace root above an angular.json stays the root', () => {
  const root = buildWorkspace({
    ...FILES,
    'nx.json': '{}',
    'apps/a/project.json': projectOf('a'),
    'web/angular.json': '{ "projects": { "ui": { "root": "ui", "projectType": "library" } } }'
  });
  const { styles } = buildStyles(join(root, 'web/ui/x.html'));

  assert.deepEqual(pathsBelow(root, styles), ['a.scss']);
});

test('a template outside every project has none', () => {
  const root = buildWorkspace({ 'x.html': '' });
  const built = buildStyles(join(root, 'x.html'));
  const expected = { styles: [], includePaths: [] };

  assert.deepEqual(built, expected);
});
