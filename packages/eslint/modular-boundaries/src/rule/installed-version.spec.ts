import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

import type { FixtureWorkspace } from '@lint-suite/rule-test-support/common/fixture-workspace.type.ts';
import { describe, it, onTestFinished, vi } from 'vitest';

import type { WorkspaceModel } from './common/modular-boundaries.type.ts';
import { installedVersion } from './installed-version.ts';
import { writeInstalled } from './test/utils/dependency-checks-under-test.spec.util.ts';
import { copyFixtureWorkspace } from './test/utils/fixture-workspace.spec.util.ts';
import { buildWorkspaceModel, validateModel } from './workspace-model.ts';

type Setup = {
  readonly workspace: FixtureWorkspace;
  readonly model: WorkspaceModel;
  readonly appRoot: string;
};

const APP = 'packages/app';

const setup = (): Setup => {
  const workspace = copyFixtureWorkspace('deps-pnpm');

  onTestFinished(workspace.dispose);

  const model = buildWorkspaceModel(workspace.directory);
  const appRoot = workspace.file(APP);
  const result: Setup = { workspace, model, appRoot };

  return result;
};

const useFakeClock = (): void => {
  vi.useFakeTimers();
  onTestFinished(() => {
    vi.useRealTimers();
  });
};

describe('FEATURE: installed version of a package', (): void => {
  describe('GIVEN an install in the project node_modules', (): void => {
    it('WHEN looked up THEN the project install wins', (): void => {
      const { workspace, model, appRoot } = setup();

      writeInstalled(workspace, 'lodash', '4.17.21', APP);
      writeInstalled(workspace, 'lodash', '3.0.0');

      assert.equal(installedVersion(model, appRoot, 'lodash'), '4.17.21');
    });
  });

  describe('GIVEN an install only at the workspace root', (): void => {
    it('WHEN looked up THEN the root install is found', (): void => {
      const { workspace, model, appRoot } = setup();

      writeInstalled(workspace, '@scope/pkg', '1.2.3');

      assert.equal(installedVersion(model, appRoot, '@scope/pkg'), '1.2.3');
    });
  });

  describe('GIVEN no install', (): void => {
    it('WHEN looked up THEN the version is unknown', (): void => {
      const { model, appRoot } = setup();

      assert.equal(installedVersion(model, appRoot, 'left-pad'), undefined);
    });
  });

  describe('GIVEN an unreadable install manifest', (): void => {
    it('WHEN looked up THEN the version is unknown', (): void => {
      const { workspace, model, appRoot } = setup();
      const manifest = workspace.file('node_modules/broken/package.json');

      mkdirSync(dirname(manifest), { recursive: true });
      writeFileSync(manifest, '{ not json');

      assert.equal(installedVersion(model, appRoot, 'broken'), undefined);
    });
  });

  describe('GIVEN an install whose version is not semver', (): void => {
    it('WHEN looked up THEN the version is unknown', (): void => {
      const { workspace, model, appRoot } = setup();

      writeInstalled(workspace, 'odd', 'garbage');

      assert.equal(installedVersion(model, appRoot, 'odd'), undefined);
    });
  });

  describe('GIVEN a package installed after the first lookup', (): void => {
    it('WHEN the model is not revalidated THEN the cached miss is kept', (): void => {
      const { workspace, model, appRoot } = setup();

      installedVersion(model, appRoot, 'zod');
      writeInstalled(workspace, 'zod', '3.0.0');

      assert.equal(installedVersion(model, appRoot, 'zod'), undefined);
    });

    it('WHEN the model is revalidated THEN the new install is found', (): void => {
      useFakeClock();

      const { workspace, model, appRoot } = setup();

      installedVersion(model, appRoot, 'zod');
      writeInstalled(workspace, 'zod', '3.0.0');
      vi.advanceTimersByTime(1);
      validateModel(model);

      assert.equal(installedVersion(model, appRoot, 'zod'), '3.0.0');
    });
  });
});
