import assert from 'node:assert/strict';

import { beforeEach, describe, it, vi } from 'vitest';

import { globalWorkspace } from './global/global-workspace.ts';
import { namedClasses } from './global/named-classes.ts';
import { workspaceExtends } from './global/workspace-extends.ts';
import { globalStylesWorkspace, lintWorkspaceFile } from './test/utils/global-workspace.spec.util.ts';

vi.mock('./global/global-workspace.ts', { spy: true });
vi.mock('./global/named-classes.ts', { spy: true });
vi.mock('./global/workspace-extends.ts', { spy: true });

const STYLES = 'apps/web/styles.scss';

describe('FEATURE: what the rule reads of a workspace', (): void => {
  beforeEach((): void => {
    vi.clearAllMocks();
  });

  describe('GIVEN a component stylesheet', (): void => {
    it('WHEN it is linted THEN nothing of the workspace is read', async (): Promise<void> => {
      const root = globalStylesWorkspace({
        'apps/web/src/a.ts': `@Component({ template: '<p></p>', styleUrl: './a.scss' }) export class A {}`,
        'apps/web/src/a.scss': '.button { color: red; }'
      });
      const warnings = await lintWorkspaceFile(root, 'apps/web/src/a.scss');

      assert.equal(warnings.length, 1);
      assert.equal(vi.mocked(globalWorkspace).mock.calls.length, 0);
      assert.equal(vi.mocked(namedClasses).mock.calls.length, 0);
      assert.equal(vi.mocked(workspaceExtends).mock.calls.length, 0);
    });
  });

  describe('GIVEN a global stylesheet', (): void => {
    it('WHEN it has only ignored classes THEN no code is read', async (): Promise<void> => {
      const root = globalStylesWorkspace({ [STYLES]: '.mat-button { color: red; }' });

      await lintWorkspaceFile(root, STYLES);

      assert.equal(vi.mocked(globalWorkspace).mock.calls.length, 1);
      assert.equal(vi.mocked(namedClasses).mock.calls.length, 0);
    });

    it('WHEN code names its class THEN the other stylesheets are not read', async (): Promise<void> => {
      const root = globalStylesWorkspace({ [STYLES]: '.button { color: red; }', 'apps/web/src/a.ts': '"button"' });

      await lintWorkspaceFile(root, STYLES);

      assert.equal(vi.mocked(namedClasses).mock.calls.length, 1);
      assert.equal(vi.mocked(workspaceExtends).mock.calls.length, 0);
    });
  });
});
