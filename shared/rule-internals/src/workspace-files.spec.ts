import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { describe, it, onTestFinished } from 'vitest';

import { gitFiles, walkFiles } from './workspace-files.ts';

const writeFiles = (files: string[]): string => {
  const root = mkdtempSync(join(tmpdir(), 'lint-suite-workspace-files-'));

  onTestFinished((): void => {
    rmSync(root, { force: true, recursive: true });
  });

  for (const path of files) {
    const file = join(root, path);

    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, '');
  }

  return root;
};

const runGit = (directory: string, args: string[]): void => {
  const result = spawnSync('git', args, { cwd: directory, encoding: 'utf8' });

  assert.equal(result.status, 0, result.stderr);
};

describe('FEATURE: workspace files', (): void => {
  describe('GIVEN a git repository', (): void => {
    it('WHEN git lists it THEN the tracked and the untracked files are known', (): void => {
      const root = writeFiles(['apps/a/tracked.ts', 'untracked.ts']);

      runGit(root, ['init', '-q']);
      runGit(root, ['add', 'apps/a/tracked.ts']);

      assert.deepEqual(gitFiles(root)?.toSorted(), ['apps/a/tracked.ts', 'untracked.ts']);
    });

    it('WHEN .gitignore names a folder THEN its files are left out', (): void => {
      const root = writeFiles(['ignored/a.ts', 'kept.ts']);

      writeFileSync(join(root, '.gitignore'), 'ignored/\n');
      runGit(root, ['init', '-q']);

      assert.deepEqual(gitFiles(root)?.toSorted(), ['.gitignore', 'kept.ts']);
    });

    it('WHEN git lists no file THEN nothing is known', (): void => {
      const root = writeFiles([]);

      runGit(root, ['init', '-q']);

      assert.equal(gitFiles(root), undefined);
    });
  });

  describe('GIVEN a folder outside git', (): void => {
    it('WHEN git lists it THEN nothing is known', (): void => {
      const root = writeFiles(['a.ts']);

      assert.equal(gitFiles(root), undefined);
    });

    it('WHEN it is walked THEN every file is found, without node_modules and .git', (): void => {
      const root = writeFiles(['a.ts', 'apps/a/b.ts', 'node_modules/dep/index.js', 'apps/a/node_modules/dep/index.js', '.git/config']);
      const files = walkFiles(root);

      assert.deepEqual(files.toSorted(), ['a.ts', join('apps', 'a', 'b.ts')]);
    });

    it('WHEN a folder that does not exist is walked THEN nothing is found', (): void => {
      const root = writeFiles([]);

      assert.deepEqual(walkFiles(join(root, 'absent')), []);
    });
  });
});
