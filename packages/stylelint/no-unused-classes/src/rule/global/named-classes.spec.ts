import assert from 'node:assert/strict';
import { symlinkSync } from 'node:fs';
import { join } from 'node:path';

import { buildWorkspace, writeFiles } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { afterEach, beforeEach, describe, it, vi } from 'vitest';

import { initGit } from '../test/utils/global-workspace.spec.util.ts';
import { namedClasses } from './named-classes.ts';

describe('FEATURE: the classes that a workspace names', (): void => {
  describe('GIVEN a workspace with a file that cannot be read', (): void => {
    it('WHEN it is searched THEN the other files still count', (): void => {
      const root = buildWorkspace({ 'z.ts': '"button"' });

      // Git lists a link whose target is gone.
      symlinkSync(join(root, 'gone.ts'), join(root, 'a.ts'), 'junction');
      initGit(root);

      assert.equal(namedClasses(root)('button'), true);
    });
  });

  describe('GIVEN a workspace that was searched', (): void => {
    beforeEach((): void => {
      vi.useFakeTimers();
    });

    afterEach((): void => {
      vi.useRealTimers();
    });

    it('WHEN a file changes within 10 seconds THEN the answer stays', (): void => {
      const root = buildWorkspace({ 'a.ts': '"link"' });

      namedClasses(root);
      writeFiles(root, { 'a.ts': '"button"' });
      vi.advanceTimersByTime(9000);

      assert.equal(namedClasses(root)('button'), false);
    });

    it('WHEN a file changes and 10 seconds pass THEN it is read again', (): void => {
      const root = buildWorkspace({ 'a.ts': '"link"' });

      namedClasses(root);
      writeFiles(root, { 'a.ts': '"button"' });
      vi.advanceTimersByTime(11_000);

      assert.equal(namedClasses(root)('button'), true);
    });
  });
});
