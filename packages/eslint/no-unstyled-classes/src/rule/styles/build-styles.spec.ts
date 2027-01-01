import assert from 'node:assert/strict';
import { join } from 'node:path';

import { describe, it } from 'vitest';

import { buildWorkspace, pathsBelow } from '../test/utils/build-workspace.spec.util.ts';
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
