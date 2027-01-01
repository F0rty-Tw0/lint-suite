import assert from 'node:assert/strict';

import { buildWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { describe, it } from 'vitest';

import { initGit } from '../test/utils/global-workspace.spec.util.ts';
import { workspaceExtends } from './workspace-extends.ts';

describe('FEATURE: the classes that a workspace extends', (): void => {
  describe('GIVEN a workspace with several stylesheets', (): void => {
    it('WHEN it is searched THEN the extended classes of every readable .scss and .css file are known', (): void => {
      const root = buildWorkspace({
        'a.scss': '.a { @extend .one; }',
        'libs/b.css': '.b { @extend .two !optional; }',
        'broken.scss': '.c { @extend .three;',
        'plain.scss': '.d { color: red; }',
        'note.ts': '.e { @extend .four; }'
      });

      assert.deepEqual(workspaceExtends(root), new Set(['one', 'two']));
    });
  });

  describe('GIVEN a stylesheet that git ignores', (): void => {
    it('WHEN the workspace is searched THEN its extended classes do not count', (): void => {
      const root = buildWorkspace({ '.gitignore': 'dist', 'dist/a.scss': '.a { @extend .one; }' });

      initGit(root);

      assert.deepEqual(workspaceExtends(root), new Set());
    });
  });
});
