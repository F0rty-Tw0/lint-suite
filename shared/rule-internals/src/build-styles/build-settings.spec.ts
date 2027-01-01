import assert from 'node:assert/strict';
import { join, relative } from 'node:path';

import { buildWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { describe, it } from 'vitest';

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

describe('FEATURE: the build settings of one project', (): void => {
  describe('GIVEN a project that several files describe', (): void => {
    it('WHEN its settings are read THEN they are added together in a fixed order', (): void => {
      const root = buildWorkspace({
        ...FILES,
        'angular.json': `{ "projects": { "shop": { "root": "shop", "architect": ${targetsWith('angular')} } } }`,
        'shop/package.json': `{ "nx": { "targets": ${targetsWith('package')} } }`,
        'shop/project.json': `{ "targets": ${targetsWith('project')} }`
      });
      const nxJson: unknown = JSON.parse(`{ "targetDefaults": ${targetsWith('default')} }`);
      const settings = buildSettings(join(root, 'shop'), root, nxJson, angularWorkspace(root));
      const stylesheets = settings.styles.map((path) => relative(root, path));
      const includePaths = settings.includePaths.map((path) => relative(root, path));

      assert.deepEqual(stylesheets, ['project.scss', 'package.scss', 'angular.scss', 'default.scss']);
      assert.deepEqual(includePaths, NAMES);
    });
  });

  describe('GIVEN an angular.json below the workspace root', (): void => {
    it('WHEN its styles are read THEN their paths start at its own folder', (): void => {
      const root = buildWorkspace({
        'web/angular.scss': '',
        'web/angular.json': `{ "projects": { "shop": { "root": "shop", "architect": ${targetsWith('angular')} } } }`
      });
      const web = join(root, 'web');
      const settings = buildSettings(join(web, 'shop'), root, undefined, angularWorkspace(web));

      assert.deepEqual(settings.styles, [join(web, 'angular.scss')]);
    });

    const libraries: [string, string, string][] = [
      ['project.json', 'ui/project.json', '{ "projectType": "library" }'],
      ['package.json', 'ui/package.json', '{ "nx": { "projectType": "library" } }'],
      ['angular.json', 'angular.json', '{ "projects": { "ui": { "root": "ui", "projectType": "library" } } }']
    ];

    it.each(libraries)('WHEN one %s says library THEN it is a library', (_name, path, text): void => {
      const root = buildWorkspace({
        'ui/project.json': '{ "projectType": "application" }',
        'ui/package.json': '{}',
        [path]: text
      });
      const settings = buildSettings(join(root, 'ui'), root, undefined, angularWorkspace(root));

      assert.equal(settings.isLibrary, true);
    });
  });

  describe('GIVEN a folder without manifests', (): void => {
    it('WHEN its settings are read THEN there are none', (): void => {
      const root = buildWorkspace({ 'ui/a.html': '' });
      const settings = buildSettings(join(root, 'ui'), root, undefined);
      const expected = { isLibrary: false, styles: [], includePaths: [] };

      assert.deepEqual(settings, expected);
    });
  });
});
