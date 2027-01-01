import assert from 'node:assert/strict';
import { join } from 'node:path';

import { buildWorkspace, pathsBelow, writeFiles } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { describe, it } from 'vitest';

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

  describe('GIVEN an entry whose root leaves the folder of the angular.json', (): void => {
    const rootsOf = (root: string, declared: string): string[] => {
      const project = { root: declared };
      const projects = { project };

      writeFiles(root, { 'web/angular.json': JSON.stringify({ projects }) });

      const workspace = angularWorkspace(join(root, 'web'));
      const roots = workspace?.projects.map((entry) => entry.root) ?? [];

      return pathsBelow(root, roots);
    };

    it.each([
      ['/', 'web'],
      ['/projects/a/', 'web/projects/a'],
      ['../libs/a', 'libs/a']
    ])('WHEN it is %s THEN the project is in %s', (declared, expected): void => {
      const root = buildWorkspace({});

      assert.deepEqual(rootsOf(root, declared), [expected]);
    });

    it.each([['..'], ['../..'], ['../../../../../../../../../../..']])('WHEN it is %s THEN it is left out', (declared): void => {
      const root = buildWorkspace({});

      assert.deepEqual(rootsOf(root, declared), []);
    });
  });

  describe('GIVEN an angular.json that was read before', (): void => {
    it('WHEN it is the same THEN it is not parsed again', (): void => {
      const root = buildWorkspace({ 'angular.json': ANGULAR });
      const first = angularWorkspace(root);
      const second = angularWorkspace(root);

      assert.equal(second?.projects, first?.projects);
    });

    it('WHEN it changed THEN the new projects are known at once', (): void => {
      const root = buildWorkspace({ 'angular.json': ANGULAR });
      const first = angularWorkspace(root);

      writeFiles(root, { 'angular.json': '{}' });

      const second = angularWorkspace(root);

      assert.equal(first?.projects.length, 2);
      assert.equal(second?.projects.length, 0);
    });
  });

  describe('GIVEN a folder without an angular.json', (): void => {
    it('WHEN the projects are read THEN nothing is found', (): void => {
      const root = buildWorkspace({ 'a.html': '' });

      assert.equal(angularWorkspace(root), undefined);
    });
  });
});
