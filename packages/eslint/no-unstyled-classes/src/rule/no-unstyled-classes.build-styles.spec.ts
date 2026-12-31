import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

import { afterEach, describe, test, vi } from 'vitest';

import { STALE_AFTER_MS } from './common/no-unstyled-classes.const.ts';
import { buildWorkspace, writeFiles } from './test/utils/build-workspace.spec.util.ts';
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

const SHOP_ENTRY = `"shop": { "root": "apps/shop", "architect": ${targetsWith(SHOP_STYLES)} }`;
const ADMIN_ENTRY = `"admin": { "root": "apps/admin", "targets": ${targetsWith(ADMIN_STYLES)} }`;

afterEach(() => {
  vi.useRealTimers();
  vi.mocked(spawnSync).mockClear();
});

describe('the places of the settings', () => {
  const places: [string, Record<string, string>][] = [
    ['project.json', { 'apps/shop/project.json': SHOP }],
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

  test.each(places)('an app knows the styles from %s', (_name, manifests) => {
    const root = buildWorkspace({ ...WORKSPACE, ...manifests });

    assert.deepEqual(reportedClasses(root, SHOP_CARD), ['from-admin', 'nowhere']);
  });

  const malformed: [string, string][] = [
    ['broken JSON', '{ "targets": '],
    ['a list', '[]'],
    ['null', 'null'],
    ['no targets and projects', '{ "targets": ["build"], "projects": "x", "targetDefaults": null, "nx": 1 }'],
    ['styles of another shape', appWith('"styles": "apps/shop/src/styles.scss"')]
  ];

  test.each(malformed)('manifests with %s are ignored', (_name, text) => {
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

describe('the projects that count', () => {
  test('an app knows its own styles only', () => {
    const root = buildWorkspace({ ...WORKSPACE, ...APPS });

    assert.deepEqual(reportedClasses(root, SHOP_CARD), ['from-admin', 'nowhere']);
  });

  const libraries: [string, Record<string, string>][] = [
    ['a project.json', { 'libs/ui/project.json': LIBRARY }],
    ['a package.json', { 'libs/ui/package.json': `{ "nx": ${LIBRARY} }` }],
    ['styles of its own', { 'libs/ui/project.json': `{ "projectType": "library", "targets": ${targetsWith(ADMIN_STYLES)} }` }]
  ];

  test.each(libraries)('a library with %s knows the styles of all projects', (_name, manifests) => {
    const root = buildWorkspace({ ...WORKSPACE, ...APPS, ...manifests });

    assert.deepEqual(reportedClasses(root, LIBRARY_CARD), ['nowhere']);
  });

  const withoutStyles: [string, string][] = [
    ['no styles', appWith('')],
    ['an empty list', appWith('"styles": []')],
    ['missing files only', appWith('"styles": ["apps/shop/src/absent.scss"]')]
  ];

  test.each(withoutStyles)('an app with %s knows the styles of all projects', (_name, manifest) => {
    const root = buildWorkspace({ ...WORKSPACE, 'apps/shop/project.json': manifest, 'apps/admin/project.json': ADMIN });

    assert.deepEqual(reportedClasses(root, SHOP_CARD), ['from-shop', 'nowhere']);
  });

  test('an Angular CLI workspace with one package.json tells its apps apart and shows its library all of them', () => {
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

  test('without a project folder nothing is searched', () => {
    const root = buildWorkspace({ ...SOURCES, 'apps/admin/project.json': ADMIN });

    assert.deepEqual(reportedClasses(root, SHOP_CARD), ['from-shop', 'from-admin', 'nowhere']);
  });
});

describe('include paths', () => {
  const INCLUDE_PATHS = '"stylePreprocessorOptions": { "includePaths": ["shared/scss"] }';
  const manifest = { 'apps/shop/project.json': appWith(`${SHOP_STYLES}, ${INCLUDE_PATHS}`) };

  test('a found stylesheet and a component stylesheet import through them', () => {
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

  test('a stylesheet of globalStyles imports through them', () => {
    const root = buildWorkspace({
      ...WORKSPACE,
      ...manifest,
      'shared/scss/_theme.scss': '.from-admin {}',
      'extra.scss': "@forward 'theme';"
    });

    assert.deepEqual(reportedClasses(root, SHOP_CARD, ['extra.scss']), ['nowhere']);
  });

  test('a template that gets its first class through them stays silent', () => {
    const root = buildWorkspace({
      ...WORKSPACE,
      ...manifest,
      'shared/scss/_theme.scss': '.themed {}',
      'apps/shop/src/card.component.scss': "@use 'theme';"
    });

    assert.deepEqual(reportedClasses(root, SHOP_CARD), []);
  });
});

describe('templates without a stylesheet', () => {
  const silent: [string, string][] = [
    ['a template file', 'apps/shop/src/bare.component.html'],
    ['an inline template', 'apps/shop/src/inline.component.ts/1_inline-template-inline.component.ts-1.component.html']
  ];

  test.each(silent)('%s stays silent although the build has styles', (_name, path) => {
    const root = buildWorkspace({ ...WORKSPACE, ...APPS, [path]: CARD });

    assert.deepEqual(reportedClasses(root, path), []);
  });
});

describe('the cost of the search', () => {
  const manifests = { 'libs/ui/project.json': LIBRARY, 'apps/shop/project.json': SHOP };

  test('git does not run when the stylesheets of the template know every class', () => {
    const root = buildWorkspace({ ...WORKSPACE, ...manifests, [LIBRARY_CARD]: '<p class="own"></p>' });

    assert.deepEqual(reportedClasses(root, LIBRARY_CARD), []);
    assert.equal(vi.mocked(spawnSync).mock.calls.length, 0);
  });

  test('git does not run for an app that has styles of its own', () => {
    const root = buildWorkspace({ ...WORKSPACE, ...manifests });

    assert.deepEqual(reportedClasses(root, SHOP_CARD), ['from-admin', 'nowhere']);
    assert.equal(vi.mocked(spawnSync).mock.calls.length, 0);
  });

  test('git runs once for several templates', () => {
    const root = buildWorkspace({ ...WORKSPACE, ...manifests });

    reportedClasses(root, LIBRARY_CARD);
    reportedClasses(root, LIBRARY_CARD);

    assert.equal(vi.mocked(spawnSync).mock.calls.length, 1);
  });

  test('changed settings are read after 10 seconds', () => {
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
