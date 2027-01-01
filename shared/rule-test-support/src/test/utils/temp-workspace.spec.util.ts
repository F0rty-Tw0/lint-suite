import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';

import { onTestFinished } from 'vitest';

import type { FixtureWorkspace } from '../common/fixture-workspace.type.ts';

/** Writes `files` (path below `root` → text). */
export const writeFiles = (root: string, files: Record<string, string>): void => {
  for (const [path, text] of Object.entries(files)) {
    const file = join(root, path);

    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  }
};

/** `paths` relative to `root`, with `/` on every platform. */
export const pathsBelow = (root: string, paths: string[]): string[] => {
  return paths.map((path) => relative(root, path).replaceAll('\\', '/'));
};

/** A temporary folder with `files`, for a whole spec: pass `dispose` to `afterAll`. */
export const writeTempWorkspace = (files: Record<string, string>): FixtureWorkspace => {
  const temporary = mkdtempSync(join(tmpdir(), 'lint-suite-'));
  // On macOS the temp folder is a link, and TypeScript names the files by their real path.
  const directory = realpathSync(temporary);
  const workspace: FixtureWorkspace = {
    directory,
    file: (path: string): string => join(directory, path),
    dispose: (): void => {
      rmSync(directory, { force: true, recursive: true });
    }
  };

  writeFiles(directory, files);

  return workspace;
};

/** A temporary folder with `files`, removed when the test ends. */
export const buildWorkspace = (files: Record<string, string>): string => {
  const { directory, dispose } = writeTempWorkspace(files);

  onTestFinished(dispose);

  return directory;
};
