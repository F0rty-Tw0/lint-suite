import assert from 'node:assert/strict';
import { join, relative } from 'node:path';

import { test } from 'vitest';

import { buildWorkspace } from '../test/utils/build-workspace.spec.util.ts';
import { angularWorkspace } from './angular-workspace.ts';
import { buildSettings } from './build-settings.ts';

const targetsWith = (name: string): string => {
  const options = `"styles": ["${name}.scss"], "stylePreprocessorOptions": { "includePaths": ["${name}"] }`;

  return `{ "build": { "options": { ${options} } } }`;
};

const NAMES = ['project', 'package', 'angular', 'default'];
const FILES: Record<string, string> = {};

for (const name of NAMES) {
  FILES[`${name}.scss`] = '';
  FILES[`${name}/_a.scss`] = '';
}

test('adds together what every file says about the project, in a fixed order', () => {
  const root = buildWorkspace({
    ...FILES,
    'nx.json': `{ "targetDefaults": ${targetsWith('default')} }`,
    'angular.json': `{ "projects": { "shop": { "root": "shop", "architect": ${targetsWith('angular')} } } }`,
    'shop/package.json': `{ "nx": { "targets": ${targetsWith('package')} } }`,
    'shop/project.json': `{ "targets": ${targetsWith('project')} }`
  });
  const settings = buildSettings(join(root, 'shop'), root, angularWorkspace(root));
  const stylesheets = settings.styles.map((path) => relative(root, path));
  const includePaths = settings.includePaths.map((path) => relative(root, path));

  assert.deepEqual(stylesheets, ['project.scss', 'package.scss', 'angular.scss', 'default.scss']);
  assert.deepEqual(includePaths, NAMES);
});

test('the paths of an angular.json start at its own folder', () => {
  const root = buildWorkspace({
    'web/angular.scss': '',
    'web/angular.json': `{ "projects": { "shop": { "root": "shop", "architect": ${targetsWith('angular')} } } }`
  });
  const web = join(root, 'web');
  const settings = buildSettings(join(web, 'shop'), root, angularWorkspace(web));

  assert.deepEqual(settings.styles, [join(web, 'angular.scss')]);
});

const libraries: [string, string, string][] = [
  ['project.json', 'ui/project.json', '{ "projectType": "library" }'],
  ['package.json', 'ui/package.json', '{ "nx": { "projectType": "library" } }'],
  ['angular.json', 'angular.json', '{ "projects": { "ui": { "root": "ui", "projectType": "library" } } }']
];

test.each(libraries)('one %s that says library is enough', (_name, path, text) => {
  const root = buildWorkspace({
    'ui/project.json': '{ "projectType": "application" }',
    'ui/package.json': '{}',
    [path]: text
  });
  const settings = buildSettings(join(root, 'ui'), root, angularWorkspace(root));

  assert.equal(settings.isLibrary, true);
});

test('a folder without manifests has no settings', () => {
  const root = buildWorkspace({ 'ui/a.html': '' });
  const settings = buildSettings(join(root, 'ui'), root);
  const expected = { isLibrary: false, styles: [], includePaths: [] };

  assert.deepEqual(settings, expected);
});
