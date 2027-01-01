import assert from 'node:assert/strict';
import { symlinkSync } from 'node:fs';
import { join } from 'node:path';

import { buildWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { describe, it } from 'vitest';

import { readText } from './text-file.ts';

describe('FEATURE: text files', (): void => {
  describe('GIVEN a file', (): void => {
    it('WHEN it is read THEN its text is known', (): void => {
      const root = buildWorkspace({ 'a.ts': 'text' });

      assert.equal(readText(join(root, 'a.ts')), 'text');
    });
  });

  describe('GIVEN a path without a file', (): void => {
    it.for(['absent.ts', '.'])('WHEN %s is read THEN nothing is known', (path): void => {
      const root = buildWorkspace({});

      assert.equal(readText(join(root, path)), undefined);
    });
  });

  describe('GIVEN a link to a device that never ends', (): void => {
    it('WHEN it is read THEN nothing is known', (): void => {
      const path = join(buildWorkspace({}), 'a.ts');

      symlinkSync('/dev/zero', path);

      assert.equal(readText(path), undefined);
    });
  });

  describe('GIVEN a link to a file of the system that says it is empty', (): void => {
    it('WHEN it is read THEN it is empty', (): void => {
      const path = join(buildWorkspace({}), 'a.ts');

      symlinkSync('/proc/version', path);

      // Only Linux has the file.
      assert.equal(readText(path) ?? '', '');
    });
  });
});
