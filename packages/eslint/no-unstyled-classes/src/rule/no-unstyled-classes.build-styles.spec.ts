import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

import { STALE_AFTER_MS } from '@lint-suite/rule-internals/timed-cache.ts';
import { buildWorkspace, writeFiles } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { afterEach, describe, it, vi } from 'vitest';

import { reportedClasses } from './test/utils/reported-classes.spec.util.ts';

vi.mock('node:child_process', { spy: true });

const SHOP_CARD = 'apps/shop/src/card.component.html';
const LIBRARY_CARD = 'libs/ui/src/card.component.html';
const CARD = '<p class="own from-shop from-admin nowhere"></p>';

const SOURCES = {
  [SHOP_CARD]: CARD,
  'apps/shop/src/card.component.scss': '.own {}',
  'apps/shop/src/styles.scss': '.from-shop {}',
  'apps/admin/src/styles.scss': '.from-admin {}',
  [LIBRARY_CARD]: CARD,
  'libs/ui/src/card.component.scss': '.own {}'
};

const WORKSPACE = { ...SOURCES, 'pnpm-workspace.yaml': 'packages: []\n' };

const SHOP_STYLES = '"styles": ["apps/shop/src/styles.scss"]';
const ADMIN_STYLES = '"styles": ["apps/admin/src/styles.scss"]';
const LIBRARY = '{ "projectType": "library" }';

const targetsWith = (options: string): string => {
  return `{ "build": { "executor": "@angular/build:application", "options": { ${options} } } }`;
};

const appWith = (options: string): string => `{ "projectType": "application", "targets": ${targetsWith(options)} }`;

const SHOP = appWith(SHOP_STYLES);
const ADMIN = appWith(ADMIN_STYLES);
const APPS = { 'apps/shop/project.json': SHOP, 'apps/admin/project.json': ADMIN };

const STORYBOOK = `{ "targets": {
  "build": { "executor": "@angular/build:application", "options": {} },
  "build-storybook": { "executor": "@storybook/angular:build-storybook", "options": { ${SHOP_STYLES} } }
} }`;

const SHOP_ENTRY = `"shop": { "root": "apps/shop", "architect": ${targetsWith(SHOP_STYLES)} }`;
const ADMIN_ENTRY = `"admin": { "root": "apps/admin", "targets": ${targetsWith(ADMIN_STYLES)} }`;

afterEach((): void => {
  vi.useRealTimers();
  vi.mocked(spawnSync).mockClear();
});

describe('FEATURE: the global styles of the Angular build', (): void => {
  describe('GIVEN settings in one place', (): void => {
    const places: [string, Record<string, string>][] = [
      ['project.json', { 'apps/shop/project.json': SHOP }],
      ['a Storybook target', { 'apps/shop/project.json': STORYBOOK }],
      ['package.json', { 'apps/shop/package.json': `{ "nx": ${SHOP} }` }],
      ['an angular.json with one project', { 'angular.json': `{ "projects": { ${SHOP_ENTRY} } }` }],
      ['an angular.json with several projects', { 'angular.json': `{ "projects": { ${ADMIN_ENTRY}, ${SHOP_ENTRY} } }` }],
      [
        'an nx.json',
        {
          'nx.json': '{ "targetDefaults": { "build": { "options": { "styles": ["{projectRoot}/src/styles.scss"] } } } }',
          'apps/shop/project.json': appWith('')
        }
      ]
    ];

    it.each(places)('WHEN %s names the styles THEN the app knows them', (_name, manifests): void => {
      const root = buildWorkspace({ ...WORKSPACE, ...manifests });

      assert.deepEqual(reportedClasses(root, SHOP_CARD), ['from-admin', 'nowhere']);
    });

    const COMMENTED_DEFAULTS =
      '{ "targetDefaults": { "build": { "options": { "styles": ["{projectRoot}/src/styles.scss",], } } }, // why\n }';
    const commented: [string, Record<string, string>][] = [
      ['project.json', { 'apps/shop/project.json': `// why\n${SHOP}` }],
      ['angular.json', { 'angular.json': `{ "projects": { ${SHOP_ENTRY}, /* why */ } }` }],
      ['nx.json', { 'nx.json': COMMENTED_DEFAULTS, 'apps/shop/project.json': appWith('') }]
    ];

    it.each(commented)('WHEN the %s holds comments and trailing commas THEN it is read all the same', (_name, manifests): void => {
      const root = buildWorkspace({ ...WORKSPACE, ...manifests });

      assert.deepEqual(reportedClasses(root, SHOP_CARD), ['from-admin', 'nowhere']);
    });

    it('WHEN a commented nx.json counts for two apps THEN an app knows its own styles and a library those of both', (): void => {
      const root = buildWorkspace({
        ...WORKSPACE,
        'nx.json': COMMENTED_DEFAULTS,
        'apps/shop/project.json': appWith(''),
        'apps/admin/project.json': appWith(''),
        'libs/ui/project.json': LIBRARY
      });

      assert.deepEqual(reportedClasses(root, SHOP_CARD), ['from-admin', 'nowhere']);
      assert.deepEqual(reportedClasses(root, LIBRARY_CARD), ['nowhere']);
    });

    const malformed: [string, string][] = [
      ['broken JSON', '{ "targets": '],
      ['a list', '[]'],
      ['null', 'null'],
      ['no targets and projects', '{ "targets": ["build"], "projects": "x", "targetDefaults": null, "nx": 1 }'],
      ['styles of another shape', appWith('"styles": "apps/shop/src/styles.scss"')]
    ];

    it.each(malformed)('WHEN the manifests hold %s THEN they are ignored', (_name, text): void => {
      const root = buildWorkspace({
        ...WORKSPACE,
        'nx.json': text,
        'angular.json': text,
        'apps/shop/project.json': text,
        'apps/shop/package.json': text,
        'apps/other/project.json': text,
        'apps/admin/project.json': ADMIN
      });

      assert.deepEqual(reportedClasses(root, SHOP_CARD), ['from-shop', 'nowhere']);
    });
  });

  describe('GIVEN a workspace with several projects', (): void => {
    it('WHEN an app has styles THEN it knows only those', (): void => {
      const root = buildWorkspace({ ...WORKSPACE, ...APPS });

      assert.deepEqual(reportedClasses(root, SHOP_CARD), ['from-admin', 'nowhere']);
    });

    const libraries: [string, Record<string, string>][] = [
      ['a project.json', { 'libs/ui/project.json': LIBRARY }],
      ['a package.json', { 'libs/ui/package.json': `{ "nx": ${LIBRARY} }` }],
      ['styles of its own', { 'libs/ui/project.json': `{ "projectType": "library", "targets": ${targetsWith(ADMIN_STYLES)} }` }]
    ];

    it.each(libraries)('WHEN a library has %s THEN it knows the styles of all projects', (_name, manifests): void => {
      const root = buildWorkspace({ ...WORKSPACE, ...APPS, ...manifests });

      assert.deepEqual(reportedClasses(root, LIBRARY_CARD), ['nowhere']);
    });

    const withoutStyles: [string, string][] = [
      ['no styles', appWith('')],
      ['an empty list', appWith('"styles": []')],
      ['missing files only', appWith('"styles": ["apps/shop/src/absent.scss"]')]
    ];

    it.each(withoutStyles)('WHEN an app has %s THEN it knows the styles of all projects', (_name, manifest): void => {
      const root = buildWorkspace({ ...WORKSPACE, 'apps/shop/project.json': manifest, 'apps/admin/project.json': ADMIN });

      assert.deepEqual(reportedClasses(root, SHOP_CARD), ['from-shop', 'nowhere']);
    });

    it('WHEN only an angular.json lists the apps THEN they are told apart and the library knows all of them', (): void => {
      const root = buildWorkspace({
        ...SOURCES,
        'package.json': '{}',
        'angular.json': `{ "projects": { ${ADMIN_ENTRY}, ${SHOP_ENTRY} } }`,
        'libs/ui/package.json': '{}'
      });
      const fromShop = reportedClasses(root, SHOP_CARD);
      const fromLibrary = reportedClasses(root, LIBRARY_CARD);

      assert.deepEqual(fromShop, ['from-admin', 'nowhere']);
      assert.deepEqual(fromLibrary, ['nowhere']);
    });

    it('WHEN an angular.json entry has the root / THEN the disk is not searched', (): void => {
      const root = buildWorkspace({ ...SOURCES, 'angular.json': '{ "projects": { "a": { "root": "/", "architect": {} } } }' });

      assert.deepEqual(reportedClasses(root, SHOP_CARD), ['from-shop', 'from-admin', 'nowhere']);
      assert.deepEqual(vi.mocked(spawnSync).mock.calls[0]?.[1]?.slice(0, 2), ['-C', root]);
    });

    it('WHEN the template has no project folder THEN nothing is searched', (): void => {
      const root = buildWorkspace({ ...SOURCES, 'apps/admin/project.json': ADMIN });

      assert.deepEqual(reportedClasses(root, SHOP_CARD), ['from-shop', 'from-admin', 'nowhere']);
    });
  });

  describe('GIVEN an app with include paths', (): void => {
    const INCLUDE_PATHS = '"stylePreprocessorOptions": { "includePaths": ["shared/scss"] }';
    const manifest = { 'apps/shop/project.json': appWith(`${SHOP_STYLES}, ${INCLUDE_PATHS}`) };

    it('WHEN a found and a component stylesheet import a file THEN they find it there', (): void => {
      const root = buildWorkspace({
        ...WORKSPACE,
        ...manifest,
        [SHOP_CARD]: '<p class="own by-component by-global nowhere"></p>',
        'shared/scss/_component.scss': '.by-component {}',
        'shared/scss/_global.scss': '.by-global {}',
        'apps/shop/src/card.component.scss': "@use 'component';\n.own {}",
        'apps/shop/src/styles.scss': "@import 'global';"
      });

      assert.deepEqual(reportedClasses(root, SHOP_CARD), ['nowhere']);
    });

    it('WHEN a stylesheet of globalStyles imports a file THEN it finds it there', (): void => {
      const root = buildWorkspace({
        ...WORKSPACE,
        ...manifest,
        'shared/scss/_theme.scss': '.from-admin {}',
        'extra.scss': "@forward 'theme';"
      });

      assert.deepEqual(reportedClasses(root, SHOP_CARD, ['extra.scss']), ['nowhere']);
    });

    it('WHEN the template gets its first class through them THEN it stays silent', (): void => {
      const root = buildWorkspace({
        ...WORKSPACE,
        ...manifest,
        'shared/scss/_theme.scss': '.themed {}',
        'apps/shop/src/card.component.scss': "@use 'theme';"
      });

      assert.deepEqual(reportedClasses(root, SHOP_CARD), []);
    });
  });

  describe('GIVEN a template without a stylesheet', (): void => {
    const silent: [string, string][] = [
      ['a template file', 'apps/shop/src/bare.component.html'],
      ['an inline template', 'apps/shop/src/inline.component.ts/1_inline-template-inline.component.ts-1.component.html']
    ];

    it.each(silent)('WHEN it is %s THEN it stays silent although the build has styles', (_name, path): void => {
      const root = buildWorkspace({ ...WORKSPACE, ...APPS, [path]: CARD });

      assert.deepEqual(reportedClasses(root, path), []);
    });
  });

  describe('GIVEN a search that costs time', (): void => {
    const manifests = { 'libs/ui/project.json': LIBRARY, 'apps/shop/project.json': SHOP };

    it('WHEN the stylesheets of the template know every class THEN git does not run', (): void => {
      const root = buildWorkspace({ ...WORKSPACE, ...manifests, [LIBRARY_CARD]: '<p class="own"></p>' });

      assert.deepEqual(reportedClasses(root, LIBRARY_CARD), []);
      assert.equal(vi.mocked(spawnSync).mock.calls.length, 0);
    });

    it('WHEN an app has styles of its own THEN git does not run', (): void => {
      const root = buildWorkspace({ ...WORKSPACE, ...manifests });

      assert.deepEqual(reportedClasses(root, SHOP_CARD), ['from-admin', 'nowhere']);
      assert.equal(vi.mocked(spawnSync).mock.calls.length, 0);
    });

    it('WHEN several templates need all projects THEN git runs once', (): void => {
      const root = buildWorkspace({ ...WORKSPACE, ...manifests });

      reportedClasses(root, LIBRARY_CARD);
      reportedClasses(root, LIBRARY_CARD);

      assert.equal(vi.mocked(spawnSync).mock.calls.length, 1);
    });

    it('WHEN 10 seconds have passed THEN changed settings are read', (): void => {
      vi.useFakeTimers();

      const root = buildWorkspace({ ...WORKSPACE, ...manifests });
      const before = reportedClasses(root, LIBRARY_CARD);

      writeFiles(root, { 'apps/admin/project.json': ADMIN });
      vi.advanceTimersByTime(STALE_AFTER_MS + 1);

      const after = reportedClasses(root, LIBRARY_CARD);

      assert.deepEqual(before, ['from-admin', 'nowhere']);
      assert.deepEqual(after, ['nowhere']);
    });
  });
});
