import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterAll, describe, expect, it, onTestFinished, vi } from 'vitest';

import { isPackageEntryPoint } from './package-entry-points.ts';

// Nx reads every package.json in the repository as a project, so these files are written to a temp folder.
const directory = mkdtempSync(join(tmpdir(), 'lint-suite-package-entry-points-'));

afterAll(() => {
  rmSync(directory, { force: true, recursive: true });
});

describe('FEATURE: package.json entry points', () => {
  describe('GIVEN a package.json whose exports change', () => {
    it('WHEN 10 seconds have passed THEN the new exports are used', () => {
      const root = join(directory, 'changing');
      const manifest = join(root, 'package.json');
      const file = join(root, 'a.ts');

      vi.useFakeTimers();
      onTestFinished(() => {
        vi.useRealTimers();
      });
      mkdirSync(root);
      writeFileSync(manifest, '{ "exports": "./b.ts" }');

      const before = isPackageEntryPoint(file);

      writeFileSync(manifest, '{ "exports": "./a.ts" }');
      vi.advanceTimersByTime(10_001);

      const after = isPackageEntryPoint(file);

      expect([before, after]).toStrictEqual([false, true]);
    });
  });

  describe('GIVEN a package.json that is not valid JSON', () => {
    it('WHEN a file beside it is checked THEN it is no entry point', () => {
      const root = join(directory, 'malformed');

      mkdirSync(root);
      writeFileSync(join(root, 'package.json'), '{ "exports": ');

      const isEntryPoint = isPackageEntryPoint(join(root, 'a.ts'));

      expect(isEntryPoint).toBe(false);
    });
  });
});
