import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';

import { onTestFinished } from 'vitest';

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

/** A temporary folder with `files`, removed when the test ends. */
export const buildWorkspace = (files: Record<string, string>): string => {
  const root = mkdtempSync(join(tmpdir(), 'lint-suite-build-styles-'));

  onTestFinished((): void => {
    rmSync(root, { force: true, recursive: true });
  });
  writeFiles(root, files);

  return root;
};
