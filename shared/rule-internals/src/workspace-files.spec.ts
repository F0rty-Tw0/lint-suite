import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, rmSync, writeFileSync } from 'node:fs';
import type * as nodeFs from 'node:fs';
import { join } from 'node:path';

import { buildWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { describe, it, vi } from 'vitest';

import { gitFiles, readableEntries, walkFiles, workspaceFiles } from './workspace-files.ts';

const FULL_FOLDER = 'full';
const FILE_COUNT = 200_000;
const COMMITTER = ['-c', 'user.name=a', '-c', 'user.email=a@example.com', '-c', 'commit.gpgsign=false'];

type NodeFs = typeof nodeFs;

type ReadOptions = {
  readonly withFileTypes: true;
};

/** Lists each file of `FULL_FOLDER` `FILE_COUNT` times, because writing that many takes seconds. */
vi.mock('node:fs', async (importOriginal): Promise<object> => {
  const fileSystem = await importOriginal<NodeFs>();
  const readdirSync = (path: string, options: ReadOptions): nodeFs.Dirent[] => {
    const entries = fileSystem.readdirSync(path, options);
    const isFull = path.endsWith(FULL_FOLDER);

    if (!isFull) return entries;

    return entries.flatMap((entry) => new Array<nodeFs.Dirent>(FILE_COUNT).fill(entry));
  };

  const mocked = { ...fileSystem, readdirSync };

  return mocked;
});

const writeFiles = (files: string[]): string => {
  const entries = files.map((path): [string, string] => [path, '']);

  return buildWorkspace(Object.fromEntries(entries));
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

    it('WHEN the workspace is listed THEN the files that git ignores are left out', (): void => {
      const root = writeFiles(['ignored/a.ts', 'kept.ts']);

      writeFileSync(join(root, '.gitignore'), 'ignored/\n');
      runGit(root, ['init', '-q']);

      assert.deepEqual(workspaceFiles(root).toSorted(), ['.gitignore', 'kept.ts']);
    });

    it('WHEN git lists no file THEN nothing is known', (): void => {
      const root = writeFiles([]);

      runGit(root, ['init', '-q']);

      assert.equal(gitFiles(root), undefined);
    });
  });

  describe('GIVEN a folder that looks like a bare repository', (): void => {
    it('WHEN git lists it THEN the command in its config does not run', (): void => {
      const root = writeFiles(['HEAD', 'config', 'objects/a', 'refs/a', 'a.ts']);
      const marker = join(root, 'marker');
      const config = `[core]\n\trepositoryformatversion = 0\n\tbare = false\n\tworktree = .\n\tfsmonitor = "echo run >> '${marker}'; false"\n`;

      writeFileSync(join(root, 'HEAD'), 'ref: refs/heads/main\n');
      writeFileSync(join(root, 'config'), config);
      gitFiles(root);

      assert.equal(existsSync(marker), false);
    });
  });

  describe('GIVEN a partial clone that misses a folder', (): void => {
    it('WHEN git lists it THEN the command that its config names for the remote does not run', (): void => {
      const root = writeFiles(['a.ts', 'apps/b.ts']);
      const marker = join(root, '.git', 'marker');

      runGit(root, ['init', '-q']);
      runGit(root, ['add', 'a.ts', 'apps/b.ts']);
      runGit(root, [...COMMITTER, 'commit', '-q', '-m', 'a']);
      runGit(root, ['sparse-checkout', 'set', '--cone', '--sparse-index', 'other']);

      const { stdout } = spawnSync('git', ['rev-parse', 'HEAD:apps'], { cwd: root, encoding: 'utf8' });
      const tree = stdout.trim();

      rmSync(join(root, '.git', 'objects', tree.slice(0, 2), tree.slice(2)), { force: true });
      runGit(root, ['config', 'core.repositoryFormatVersion', '1']);
      runGit(root, ['config', 'extensions.partialClone', 'origin']);
      runGit(root, ['config', 'remote.origin.url', 'ssh://host/a']);
      runGit(root, ['config', 'remote.origin.promisor', 'true']);
      runGit(root, ['config', 'core.sshCommand', `echo run >> '${marker}'; false`]);
      gitFiles(root);

      assert.equal(existsSync(marker), false);
    });
  });

  describe('GIVEN a folder outside git', (): void => {
    it('WHEN git lists it THEN nothing is known', (): void => {
      const root = writeFiles(['a.ts']);

      assert.equal(gitFiles(root), undefined);
    });

    it('WHEN the workspace is listed THEN its folders are walked', (): void => {
      const root = writeFiles(['a.ts', 'apps/a/b.ts', 'node_modules/dep/index.js']);

      assert.deepEqual(workspaceFiles(root).toSorted(), ['a.ts', join('apps', 'a', 'b.ts')]);
    });

    it('WHEN it is walked THEN every file is found, without node_modules and .git', (): void => {
      const root = writeFiles(['a.ts', 'apps/a/b.ts', 'node_modules/dep/index.js', 'apps/a/node_modules/dep/index.js', '.git/config']);
      const files = walkFiles(root);

      assert.deepEqual(files.toSorted(), ['a.ts', join('apps', 'a', 'b.ts')]);
    });

    it('WHEN one folder holds 200000 files THEN all of them are found', (): void => {
      const root = writeFiles([join(FULL_FOLDER, 'a.ts')]);
      const files = walkFiles(root);

      assert.equal(files.length, FILE_COUNT);
    });

    it('WHEN a folder that does not exist is walked THEN nothing is found', (): void => {
      const root = writeFiles([]);

      assert.deepEqual(walkFiles(join(root, 'absent')), []);
    });

    it('WHEN the entries of a folder that does not exist are read THEN there are none', (): void => {
      const root = writeFiles([]);

      assert.deepEqual(readableEntries(join(root, 'absent')), []);
    });
  });
});
