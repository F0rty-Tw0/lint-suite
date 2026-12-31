import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { onTestFinished, test } from 'vitest';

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

test('git lists the tracked and the untracked files', (): void => {
  const root = writeFiles(['apps/a/tracked.ts', 'untracked.ts']);

  runGit(root, ['init', '-q']);
  runGit(root, ['add', 'apps/a/tracked.ts']);

  assert.deepEqual(gitFiles(root)?.toSorted(), ['apps/a/tracked.ts', 'untracked.ts']);
});

test('git leaves out what .gitignore names', (): void => {
  const root = writeFiles(['ignored/a.ts', 'kept.ts']);

  writeFileSync(join(root, '.gitignore'), 'ignored/\n');
  runGit(root, ['init', '-q']);

  assert.deepEqual(gitFiles(root)?.toSorted(), ['.gitignore', 'kept.ts']);
});

test('nothing is known when git lists no file', (): void => {
  const root = writeFiles([]);

  runGit(root, ['init', '-q']);

  assert.equal(gitFiles(root), undefined);
});

test('nothing is known outside git', (): void => {
  const root = writeFiles(['a.ts']);

  assert.equal(gitFiles(root), undefined);
});

test('the walk lists every file below the root and skips node_modules and .git', (): void => {
  const root = writeFiles(['a.ts', 'apps/a/b.ts', 'node_modules/dep/index.js', 'apps/a/node_modules/dep/index.js', '.git/config']);
  const files = walkFiles(root);

  assert.deepEqual(files.toSorted(), ['a.ts', join('apps', 'a', 'b.ts')]);
});

test('the walk of a folder that does not exist finds nothing', (): void => {
  const root = writeFiles([]);

  assert.deepEqual(walkFiles(join(root, 'absent')), []);
});
