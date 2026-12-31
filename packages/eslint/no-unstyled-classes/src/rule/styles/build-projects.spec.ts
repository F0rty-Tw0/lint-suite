import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join, relative } from 'node:path';

import { afterEach, test, vi } from 'vitest';

import { STALE_AFTER_MS } from '../common/no-unstyled-classes.const.ts';
import type { BuildSettings } from '../common/no-unstyled-classes.type.ts';
import { buildWorkspace, writeFiles } from '../test/utils/build-workspace.spec.util.ts';
import { angularWorkspace } from './angular-workspace.ts';
import { buildProjects } from './build-projects.ts';

const PROJECT = '{ "targets": { "build": { "options": { "styles": ["{projectRoot}/own.scss"] } } } }';
const ANGULAR = '{ "projects": { "web": { "root": "web", "targets": { "build": { "options": { "styles": ["web/own.scss"] } } } } } }';

const stylesIn = (root: string, projects: BuildSettings[]): string[] => {
  const styles = projects.flatMap((project) => project.styles);

  return styles.map((path) => relative(root, path).replaceAll('\\', '/'));
};

const initGit = (root: string): void => {
  const { status, stderr } = spawnSync('git', ['init', '-q'], { cwd: root, encoding: 'utf8' });

  assert.equal(status, 0, stderr);
};

afterEach(() => {
  vi.useRealTimers();
});

test('lists the projects that git does not ignore, sorted by folder', () => {
  const root = buildWorkspace({
    '.gitignore': 'dist/\n',
    'libs/b/project.json': PROJECT,
    'libs/b/own.scss': '',
    'apps/a/package.json': `{ "nx": ${PROJECT} }`,
    'apps/a/own.scss': '',
    'dist/c/project.json': PROJECT,
    'dist/c/own.scss': ''
  });

  initGit(root);

  assert.deepEqual(stylesIn(root, buildProjects(root)), ['apps/a/own.scss', 'libs/b/own.scss']);
});

test('walks the folders outside git, without node_modules', () => {
  const root = buildWorkspace({
    'apps/a/project.json': PROJECT,
    'apps/a/own.scss': '',
    'node_modules/dep/project.json': PROJECT,
    'node_modules/dep/own.scss': ''
  });

  assert.deepEqual(stylesIn(root, buildProjects(root)), ['apps/a/own.scss']);
});

test('two angular.json files below one workspace root each know their own entries', () => {
  const root = buildWorkspace({
    'apps/a/angular.json': ANGULAR,
    'apps/a/web/own.scss': '',
    'apps/b/angular.json': ANGULAR,
    'apps/b/web/own.scss': ''
  });
  const first = buildProjects(root, angularWorkspace(join(root, 'apps/a')));
  const second = buildProjects(root, angularWorkspace(join(root, 'apps/b')));

  assert.deepEqual(stylesIn(root, first), ['apps/a/web/own.scss']);
  assert.deepEqual(stylesIn(root, second), ['apps/b/web/own.scss']);
});

test('keeps the projects for 10 seconds, then reads new and changed ones', () => {
  vi.useFakeTimers();

  const root = buildWorkspace({ 'apps/a/project.json': '{}', 'apps/a/own.scss': '', 'apps/b/own.scss': '' });
  const first = buildProjects(root);

  writeFiles(root, { 'apps/a/project.json': PROJECT, 'apps/b/project.json': PROJECT });
  vi.advanceTimersByTime(STALE_AFTER_MS);

  const kept = buildProjects(root);

  vi.advanceTimersByTime(1);

  const fresh = buildProjects(root);

  assert.deepEqual(stylesIn(root, first), []);
  assert.equal(kept, first);
  assert.deepEqual(stylesIn(root, fresh), ['apps/a/own.scss', 'apps/b/own.scss']);
});
