import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { afterAll, test, vi } from 'vitest';

import { buildWorkspace } from '../test/utils/build-workspace.spec.util.ts';
import { fixtureCase, fixtureDirectory, fixtureFile } from '../test/utils/fixture-template.spec.util.ts';
import { stylesheetClasses } from './stylesheet-classes.ts';
import { buildStylesheets, templateStylesheets } from './template-stylesheets.ts';

vi.mock('./stylesheet-classes.ts', { spy: true });

const globalDirectory = fixtureDirectory('global');
const otherDirectory = fixtureDirectory('no-stylesheet');
const appTemplate = fixtureFile('global', 'app.component.html');
const plainTemplate = fixtureFile('no-stylesheet', 'plain.component.html');

const WORKSPACE_FILES = {
  'nx.json': '{}',
  'src/styles.scss': '.root-one {}',
  'libs/ui/package.json': '{}',
  'libs/ui/src/styles.scss': '.lib-one {}'
};

const workspace = mkdtempSync(join(tmpdir(), 'lint-suite-template-stylesheets-'));
const libraryTemplate = join(workspace, 'libs/ui/src/card.component.html');

for (const [path, content] of Object.entries(WORKSPACE_FILES)) {
  const file = join(workspace, path);

  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}

afterAll(() => {
  rmSync(workspace, { force: true, recursive: true });
});

test('knows the classes of the component stylesheet', () => {
  const lookup = templateStylesheets(appTemplate, '', globalDirectory, []);
  const classes = lookup();

  assert.equal(classes.has('local'), true);
  assert.equal(classes.has('global-one'), false);
});

test('merges the global stylesheets', () => {
  const lookup = templateStylesheets(appTemplate, '', globalDirectory, ['./styles.scss']);
  const classes = lookup();

  assert.equal(classes.has('local'), true);
  assert.equal(classes.has('global-one'), true);
});

test('finds a global stylesheet of the project when ESLint runs in another folder', () => {
  const lookup = templateStylesheets(appTemplate, '', otherDirectory, ['./styles.scss']);

  assert.equal(lookup().has('global-one'), true);
});

test('finds a global stylesheet given from the workspace root when ESLint runs in another folder', () => {
  const path = 'packages/eslint/no-unstyled-classes/src/rule/test/fixtures/global/styles.scss';
  const lookup = templateStylesheets(appTemplate, '', otherDirectory, [path]);

  assert.equal(lookup().has('global-one'), true);
});

test.each([
  ['the workspace root', workspace],
  ['the library', join(workspace, 'libs/ui')],
  ['another folder', otherDirectory]
])('merges the global stylesheets of the library and the workspace root when ESLint runs in %s', (_name, cwd) => {
  const lookup = templateStylesheets(libraryTemplate, '', cwd, ['src/styles.scss']);
  const classes = lookup();

  assert.equal(classes.has('lib-one'), true);
  assert.equal(classes.has('root-one'), true);
  assert.equal(classes.size, 2);
});

test('ignores a global stylesheet that does not exist', () => {
  const lookup = templateStylesheets(appTemplate, '', globalDirectory, ['./absent.scss']);
  const classes = lookup();

  assert.equal(classes.has('local'), true);
});

test('merges stylesheets linked from the template', () => {
  const { code, filename } = fixtureCase('linked', 'page.html');
  const lookup = templateStylesheets(filename, code, globalDirectory, []);
  const classes = lookup();

  assert.equal(classes.has('linked'), true);
  assert.equal(classes.has('nope'), false);
});

test('knows nothing when neither component nor global styles resolve', () => {
  const lookup = templateStylesheets(plainTemplate, '', globalDirectory, []);

  assert.equal(lookup().size, 0);
});

test('resolves the stylesheets once and reuses the result', () => {
  const lookup = templateStylesheets(appTemplate, '', globalDirectory, []);

  assert.equal(lookup(), lookup());
});

test('adds the styles that the build names to every other stylesheet', () => {
  const root = buildWorkspace({
    'project.json': '{ "targets": { "build": { "options": { "styles": ["built.scss"] } } } }',
    'built.scss': '.built {}',
    'extra.scss': '.extra {}',
    'linked.css': '.linked {}',
    'x.component.html': '',
    'x.component.scss': '.own {}'
  });
  const link = '<link rel="stylesheet" href="./linked.css" />';
  const lookup = buildStylesheets('x.component.html', link, root, ['extra.scss']);
  const classes = lookup();

  assert.equal(classes.has('built'), true);
  assert.equal(classes.has('extra'), true);
  assert.equal(classes.size, 2);
  assert.equal(lookup(), classes);
});

test('the templates of a library share the classes of the build', (): void => {
  const root = buildWorkspace({
    'nx.json': '{}',
    'app/project.json': '{ "targets": { "build": { "options": { "styles": ["app/styles.scss"] } } } }',
    'app/styles.scss': '.built {}',
    'ui/project.json': '{ "projectType": "library" }',
    'ui/a.component.scss': '.a {}',
    'ui/b.component.scss': '.b {}'
  });

  vi.mocked(stylesheetClasses).mockClear();

  const first = buildStylesheets(join(root, 'ui/a.component.html'), '', root, [])();
  const second = buildStylesheets(join(root, 'ui/b.component.html'), '', root, [])();
  const sets = vi.mocked(stylesheetClasses).mock.results.map(({ value }): unknown => value);

  assert.deepEqual([first.has('a'), first.has('b'), first.has('built')], [true, false, true]);
  assert.deepEqual([second.has('a'), second.has('b'), second.has('built')], [false, true, true]);
  assert.equal(new Set(sets).size, 3);
});
