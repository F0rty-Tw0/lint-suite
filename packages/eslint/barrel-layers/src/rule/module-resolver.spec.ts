import { mkdirSync, symlinkSync } from 'node:fs';

import { STALE_AFTER_MS } from '@lint-suite/rule-internals/timed-cache.ts';
import type { FixtureWorkspace } from '@lint-suite/rule-test-support/common/fixture-workspace.type.ts';
import { writeFiles, writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { workspaceFile } from './module-resolver.ts';

const APP = 'apps/web/src/main.ts';

const FILES: Record<string, string> = {
  'apps/web/tsconfig.json': '{ "files": [], "references": [{ "path": "./tsconfig.app.json" }, { "path": "./tsconfig.paths.json" }] }',
  'apps/web/tsconfig.app.json': '{ "compilerOptions": { "module": "nodenext" } }',
  'apps/web/tsconfig.paths.json': '{ "extends": "./tsconfig.options.json" }',
  'apps/web/tsconfig.options.json': '{ "compilerOptions": { "paths": { "~/*": ["./src/*"] }, "customConditions": ["source"] } }',
  'apps/web/src/near.ts': '',
  'libs/linked/package.json':
    '{ "name": "@app/linked", "exports": { ".": { "types": "./src/index.ts" }, "./parts": { "import": "./src/parts.ts" }, "./own": { "source": "./src/own.ts" } } }',
  'libs/linked/src/index.ts': '',
  'libs/linked/src/parts.ts': '',
  'libs/linked/src/own.ts': '',
  'libs/linked/src/private.ts': '',
  'node_modules/npm-package/package.json': '{ "name": "npm-package", "types": "./index.d.ts" }',
  'node_modules/npm-package/index.d.ts': '',
  'loose/main.ts': '',
  'loose/near.ts': ''
};

const FOUND: [string, string, string][] = [
  ['a relative path without an extension', './near', 'apps/web/src/near.ts'],
  ['a relative path with .ts', './near.ts', 'apps/web/src/near.ts'],
  ['a relative path with .js', './near.js', 'apps/web/src/near.ts'],
  ['a path alias of a config that the solution file names', '~/near', 'apps/web/src/near.ts'],
  ['a linked package', '@app/linked', 'libs/linked/src/index.ts'],
  ['another entry of a linked package', '@app/linked/parts', 'libs/linked/src/parts.ts'],
  ['an entry behind a custom condition', '@app/linked/own', 'libs/linked/src/own.ts']
];

const NOT_FOUND: [string, string][] = [
  ['a file that a linked package does not export', '@app/linked/src/private'],
  ['an npm package', 'npm-package'],
  ['a module of Node', 'node:fs'],
  ['a module of Node without its prefix', 'fs'],
  ['a file that is missing', './missing']
];

describe('FEATURE: module resolver', () => {
  let workspace: FixtureWorkspace;

  beforeAll(() => {
    workspace = writeTempWorkspace(FILES);
    mkdirSync(workspace.file('node_modules/@app'));
    symlinkSync(workspace.file('libs/linked'), workspace.file('node_modules/@app/linked'), 'junction');
  });

  afterAll(() => {
    workspace.dispose();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('GIVEN a source that means a file of the workspace', () => {
    it.each(FOUND)('WHEN it is %s THEN the real path is found', (_title, source, expected) => {
      const file = workspaceFile(source, workspace.file(APP));

      expect(file).toBe(workspace.file(expected));
    });
  });

  describe('GIVEN a source that means no file of the workspace', () => {
    it.each(NOT_FOUND)('WHEN it is %s THEN nothing is found', (_title, source) => {
      const file = workspaceFile(source, workspace.file(APP));

      expect(file).toBeUndefined();
    });
  });

  describe('GIVEN a file without a tsconfig above it', () => {
    it('WHEN it imports a file THEN the file is found', () => {
      const file = workspaceFile('./near', workspace.file('loose/main.ts'));

      expect(file).toBe(workspace.file('loose/near.ts'));
    });
  });

  describe('GIVEN an editor that keeps the rule loaded', () => {
    it('WHEN a missing file is written THEN it is found after the time limit', () => {
      const importer = workspace.file(APP);

      vi.useFakeTimers();

      const before = workspaceFile('./later', importer);

      writeFiles(workspace.directory, { 'apps/web/src/later.ts': '' });
      vi.advanceTimersByTime(STALE_AFTER_MS + 1);

      const after = workspaceFile('./later', importer);

      expect([before, after]).toStrictEqual([undefined, workspace.file('apps/web/src/later.ts')]);
    });
  });
});
