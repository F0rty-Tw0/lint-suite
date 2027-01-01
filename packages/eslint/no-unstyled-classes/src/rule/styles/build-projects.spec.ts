import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { buildWorkspace, pathsBelow, writeFiles } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { afterEach, describe, it, vi } from 'vitest';

import { STALE_AFTER_MS } from '../common/no-unstyled-classes.const.ts';
import type { BuildSettings } from '../common/no-unstyled-classes.type.ts';
import { angularWorkspace } from './angular-workspace.ts';
import { buildProjects } from './build-projects.ts';

vi.mock('node:fs', { spy: true });

const PROJECT = '{ "targets": { "build": { "options": { "styles": ["{projectRoot}/own.scss"] } } } }';
const ANGULAR = '{ "projects": { "web": { "root": "web", "targets": { "build": { "options": { "styles": ["web/own.scss"] } } } } } }';

const stylesIn = (root: string, projects: BuildSettings[]): string[] => {
  const styles = projects.flatMap((project) => project.styles);

  return pathsBelow(root, styles);
};

const initGit = (root: string): void => {
  const { status, stderr } = spawnSync('git', ['init', '-q'], { cwd: root, encoding: 'utf8' });

  assert.equal(status, 0, stderr);
};

afterEach((): void => {
  vi.useRealTimers();
});

describe('FEATURE: the build settings of all projects', (): void => {
  describe('GIVEN a workspace in git', (): void => {
    it('WHEN the projects are read THEN those that git does not ignore are sorted by folder', (): void => {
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
  });

  describe('GIVEN a workspace outside git', (): void => {
    it('WHEN the projects are read THEN the folders are walked, without node_modules', (): void => {
      const root = buildWorkspace({
        'apps/a/project.json': PROJECT,
        'apps/a/own.scss': '',
        'node_modules/dep/project.json': PROJECT,
        'node_modules/dep/own.scss': ''
      });

      assert.deepEqual(stylesIn(root, buildProjects(root)), ['apps/a/own.scss']);
    });
  });

  describe('GIVEN two angular.json files below one workspace root', (): void => {
    it('WHEN the projects are read for each THEN each knows its own entries', (): void => {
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
  });

  describe('GIVEN a workspace with an nx.json', (): void => {
    it('WHEN several projects are read THEN the nx.json is read once', (): void => {
      const root = buildWorkspace({ 'nx.json': '{}', 'apps/a/project.json': PROJECT, 'apps/b/project.json': PROJECT });

      buildProjects(root);

      const paths = vi.mocked(readFileSync).mock.calls.map(([path]) => path);
      const reads = paths.filter((path) => path === join(root, 'nx.json'));

      assert.equal(reads.length, 1);
    });
  });

  describe('GIVEN projects that were read before', (): void => {
    it('WHEN 10 seconds have passed THEN new and changed ones are read, and not earlier', (): void => {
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
  });
});
