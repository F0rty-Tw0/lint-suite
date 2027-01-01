import assert from 'node:assert/strict';
import { join } from 'node:path';

import { describe, it } from 'vitest';

import { buildWorkspace } from '../test/utils/build-workspace.spec.util.ts';
import { angularWorkspace } from './angular-workspace.ts';

const ANGULAR = `{ "projects": {
  "site": { "root": "", "projectType": "application", "architect": { "build": {} } },
  "ui": { "root": "projects/ui/", "projectType": "library", "targets": { "test": {} } },
  "no-root": { "projectType": "library" },
  "old": "projects/old"
} }`;

describe('FEATURE: the projects of an angular.json', (): void => {
  describe('GIVEN two angular.json files above a folder', (): void => {
    it('WHEN the projects are read THEN they come from the nearest file', (): void => {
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
  });

  describe('GIVEN an angular.json of another shape', (): void => {
    it.each([['{'], ['[]'], ['{ "projects": [] }']])('WHEN it holds %s THEN it has no projects', (text): void => {
      const root = buildWorkspace({ 'angular.json': text });
      const workspace = angularWorkspace(root);
      const expected = { root, projects: [] };

      assert.deepEqual(workspace, expected);
    });
  });

  describe('GIVEN a folder without an angular.json', (): void => {
    it('WHEN the projects are read THEN nothing is found', (): void => {
      const root = buildWorkspace({ 'a.html': '' });

      assert.equal(angularWorkspace(root), undefined);
    });
  });
});
