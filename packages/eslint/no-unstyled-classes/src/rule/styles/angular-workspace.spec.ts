import assert from 'node:assert/strict';
import { join } from 'node:path';

import { test } from 'vitest';

import { buildWorkspace } from '../test/utils/build-workspace.spec.util.ts';
import { angularWorkspace } from './angular-workspace.ts';

const ANGULAR = `{ "projects": {
  "site": { "root": "", "projectType": "application", "architect": { "build": {} } },
  "ui": { "root": "projects/ui/", "projectType": "library", "targets": { "test": {} } },
  "no-root": { "projectType": "library" },
  "old": "projects/old"
} }`;

test('reads the projects of the nearest angular.json', () => {
  const root = buildWorkspace({ 'angular.json': '{}', 'web/angular.json': ANGULAR, 'web/projects/ui/a.html': '' });
  const workspace = angularWorkspace(join(root, 'web/projects/ui'));
  const web = join(root, 'web');
  const build = [{ name: 'build', settings: {} }];
  const unitTest = [{ name: 'test', settings: {} }];
  const site = { isLibrary: false, targets: build };
  const ui = { isLibrary: true, targets: unitTest };
  const projects = [
    { root: web, manifest: site },
    { root: join(web, 'projects/ui'), manifest: ui }
  ];
  const expected = { root: web, projects };

  assert.deepEqual(workspace, expected);
});

test.each([['{'], ['[]'], ['{ "projects": [] }']])('an angular.json with %s has no projects', (text) => {
  const root = buildWorkspace({ 'angular.json': text });
  const workspace = angularWorkspace(root);
  const expected = { root, projects: [] };

  assert.deepEqual(workspace, expected);
});

test('nothing is found without an angular.json', () => {
  const root = buildWorkspace({ 'a.html': '' });

  assert.equal(angularWorkspace(root), undefined);
});
