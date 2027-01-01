import assert from 'node:assert/strict';
import { join } from 'node:path';

import { buildWorkspace, pathsBelow } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { describe, it } from 'vitest';

import type { WorkspaceBuild } from '../common/build-styles.type.ts';
import { buildStyles, workspaceBuild } from './build-styles.ts';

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

const WORKSPACE_FILES = ['apps/b/src/x.scss', 'libs/ui/src/x.scss', 'x.scss'];
const ANGULAR_FILES = ['src/x.scss', 'projects/admin/src/x.scss', 'projects/ui/src/x.scss'];

const stylesOf = (root: string, build?: WorkspaceBuild): string[] => {
  const styles = build?.projects.flatMap((project) => project.styles) ?? [];

  return pathsBelow(root, styles);
};

describe('FEATURE: the build styles of a template', (): void => {
  describe('GIVEN a workspace with several projects', (): void => {
    it('WHEN the template is in an app THEN it has the styles and include paths of the app', (): void => {
      const root = buildWorkspace({ ...FILES, ...MANIFESTS });
      const { styles, includePaths } = buildStyles(join(root, 'apps/b/src/x.html'));

      assert.deepEqual(pathsBelow(root, styles), ['b.scss']);
      assert.deepEqual(pathsBelow(root, includePaths), ['scss/b']);
    });

    it('WHEN the template is in a library THEN it has those of every project with styles, sorted by folder', (): void => {
      const root = buildWorkspace({ ...FILES, ...MANIFESTS });
      const { styles, includePaths } = buildStyles(join(root, 'libs/ui/src/x.html'));

      assert.deepEqual(pathsBelow(root, styles), ['a.scss', 'b.scss']);
      assert.deepEqual(pathsBelow(root, includePaths), ['scss/a', 'scss/b']);
    });
  });

  describe('GIVEN an Angular CLI workspace', (): void => {
    it.each(angularCases)(
      'WHEN the template is %s THEN the nearest entry of the angular.json is its project',
      (path, expected): void => {
        const root = buildWorkspace({ ...FILES, 'package.json': '{}', 'angular.json': ANGULAR, 'projects/ui/package.json': '{}' });
        const { styles } = buildStyles(join(root, path));

        assert.deepEqual(pathsBelow(root, styles), expected);
      }
    );

    it('WHEN a library has a package.json THEN it knows a project that the angular.json does not list', (): void => {
      const root = buildWorkspace({
        ...FILES,
        'angular.json': '{ "projects": {} }',
        'apps/a/project.json': projectOf('a'),
        'libs/ui/package.json': '{ "nx": { "projectType": "library" } }'
      });
      const { styles } = buildStyles(join(root, 'libs/ui/x.html'));

      assert.deepEqual(pathsBelow(root, styles), ['a.scss']);
    });

    it('WHEN a workspace root lies above it THEN that stays the root', (): void => {
      const root = buildWorkspace({
        ...FILES,
        'nx.json': '{}',
        'apps/a/project.json': projectOf('a'),
        'web/angular.json': '{ "projects": { "ui": { "root": "ui", "projectType": "library" } } }'
      });
      const { styles } = buildStyles(join(root, 'web/ui/x.html'));

      assert.deepEqual(pathsBelow(root, styles), ['a.scss']);
    });
  });

  describe('GIVEN a template outside every project', (): void => {
    it('WHEN its styles are read THEN there are none', (): void => {
      const root = buildWorkspace({ 'x.html': '' });
      const built = buildStyles(join(root, 'x.html'));
      const expected = { styles: [], includePaths: [] };

      assert.deepEqual(built, expected);
    });
  });
});

describe('FEATURE: the workspace of a file', (): void => {
  describe('GIVEN a workspace with several projects', (): void => {
    it.each(WORKSPACE_FILES)('WHEN the file is %s THEN it has the folder and every project of the workspace', (path): void => {
      const root = buildWorkspace({ ...FILES, ...MANIFESTS, 'package.json': '{}' });
      const build = workspaceBuild(join(root, path));

      assert.equal(build?.root, root);
      assert.equal(build.projects.length, 5);
      assert.deepEqual(stylesOf(root, build), ['a.scss', 'b.scss']);
    });

    it('WHEN two files of it are looked up THEN both have the same array of projects', (): void => {
      const root = buildWorkspace({ ...FILES, ...MANIFESTS });
      const app = workspaceBuild(join(root, 'apps/b/x.scss'));
      const library = workspaceBuild(join(root, 'libs/ui/x.scss'));

      assert.ok(app);
      assert.equal(app.projects, library?.projects);
    });
  });

  describe('GIVEN an Angular CLI workspace', (): void => {
    it.each(ANGULAR_FILES)('WHEN the file is %s THEN it has the folder and every project of the angular.json', (path): void => {
      const root = buildWorkspace({ ...FILES, 'package.json': '{}', 'angular.json': ANGULAR, 'projects/ui/package.json': '{}' });
      const build = workspaceBuild(join(root, path));

      assert.equal(build?.root, root);
      assert.deepEqual(stylesOf(root, build), ['a.scss', 'b.scss']);
    });
  });

  describe('GIVEN a file outside every project', (): void => {
    it('WHEN its workspace is looked up THEN there is none', (): void => {
      const root = buildWorkspace({ 'x.scss': '' });

      assert.equal(workspaceBuild(join(root, 'x.scss')), undefined);
    });
  });
});
