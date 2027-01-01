import assert from 'node:assert/strict';
import { rmSync, utimesSync, writeFileSync } from 'node:fs';
import { relative } from 'node:path';

import type { FixtureWorkspace } from '@lint-suite/rule-test-support/common/fixture-workspace.type.ts';
import { describe, it, onTestFinished, vi } from 'vitest';

import { DEFAULT_IGNORED_FILES } from './common/dependency-checks.const.ts';
import type { WorkspaceModel } from './common/modular-boundaries.type.ts';
import { copyFixtureWorkspace } from './test/utils/fixture-workspace.spec.util.ts';
import { usedPackagesFor } from './used-packages.ts';
import { buildWorkspaceModel, validateModel } from './workspace-model.ts';

type Setup = {
  readonly workspace: FixtureWorkspace;
  readonly model: WorkspaceModel;
};

const SUB = 'packages/app/src/sub.ts';

const setup = (extraFiles: Record<string, string> = {}): Setup => {
  const workspace = copyFixtureWorkspace('deps-pnpm');

  onTestFinished(workspace.dispose);

  for (const [path, text] of Object.entries(extraFiles)) {
    writeFileSync(workspace.file(path), text);
  }

  const model = buildWorkspaceModel(workspace.directory);
  const result: Setup = { workspace, model };

  return result;
};

const appUses = ({ workspace, model }: Setup, ignoredFiles: string[] = DEFAULT_IGNORED_FILES): Record<string, string[]> => {
  const used = usedPackagesFor(model, ignoredFiles);
  const app = model.projects.find((project) => project.id === '@deps/app');

  assert.ok(app);

  const byName = used.get(app) ?? new Map<string, string[]>();
  const toRelative = ([name, files]: [string, string[]]): [string, string[]] => {
    const paths = files.map((file) => relative(workspace.directory, file));

    return [name, paths];
  };
  const pairs = [...byName];
  const entries = pairs.map(toRelative);

  return Object.fromEntries(entries);
};

const useFakeClock = (): void => {
  vi.useFakeTimers();
  onTestFinished(() => {
    vi.useRealTimers();
  });
};

const rewrite = (path: string, text: string): void => {
  const future = new Date(Date.now() + 60_000);

  writeFileSync(path, text);
  utimesSync(path, future, future);
};

const expectedDefault = {
  '@deps/lib': ['packages/app/src/aliased.ts', 'packages/app/src/index.ts', SUB],
  '@scope/pkg': [SUB],
  'left-pad': ['packages/app/src/index.ts'],
  lodash: [SUB]
};

describe('FEATURE: packages used by each project', (): void => {
  describe('GIVEN the pnpm fixture with default ignored files', (): void => {
    it('WHEN app is read THEN npm names and workspace packages imported by name or alias are used', (): void => {
      const uses = appUses(setup());

      assert.deepEqual(uses, expectedDefault);
    });

    it('WHEN read twice THEN the cached map is returned', (): void => {
      const { model } = setup();
      const first = usedPackagesFor(model, DEFAULT_IGNORED_FILES);

      assert.equal(usedPackagesFor(model, DEFAULT_IGNORED_FILES), first);
    });
  });

  describe('GIVEN no ignored files', (): void => {
    it('WHEN app is read THEN the fixture import counts', (): void => {
      const uses = appUses(setup(), []);
      const fake = 'packages/app/src/fixtures/fake.ts';

      assert.deepEqual(uses['not-a-real-pkg'], [fake]);
    });
  });

  describe('GIVEN an uppercase file importing a workspace package', (): void => {
    it('WHEN app is read THEN its file list is in code-unit order', (): void => {
      const zeta = 'packages/app/src/Zeta.ts';
      const files = { [zeta]: "import '@deps/lib';\n" };
      const uses = appUses(setup(files));
      const expected = [zeta, 'packages/app/src/aliased.ts', 'packages/app/src/index.ts', SUB];

      assert.deepEqual(uses['@deps/lib'], expected);
    });
  });

  describe('GIVEN a source file rewritten after the first read', (): void => {
    it('WHEN the model is revalidated THEN the new import is used and the old one is not', (): void => {
      useFakeClock();

      const fixture = setup();

      appUses(fixture);
      rewrite(fixture.workspace.file(SUB), "import 'zod';\n");
      vi.advanceTimersByTime(1);
      validateModel(fixture.model);

      const uses = appUses(fixture);

      assert.deepEqual(uses['zod'], [SUB]);
      assert.equal(uses['lodash'], undefined);
    });

    it('WHEN the model is revalidated with no change THEN the cached map is kept', (): void => {
      useFakeClock();

      const { model } = setup();
      const first = usedPackagesFor(model, DEFAULT_IGNORED_FILES);

      vi.advanceTimersByTime(1);
      validateModel(model);

      assert.equal(usedPackagesFor(model, DEFAULT_IGNORED_FILES), first);
    });
  });

  describe('GIVEN a package used only through import.meta.resolve', (): void => {
    const PLUGIN = 'packages/app/src/plugin.ts';
    const resolving = {
      [PLUGIN]: "export const plugin = import.meta.resolve('resolved-only');\n"
    };

    it('WHEN app is read THEN the package is used', (): void => {
      const uses = appUses(setup(resolving));

      assert.deepEqual(uses['resolved-only'], [PLUGIN]);
    });

    it('WHEN the call is dropped and the model revalidated THEN the package is no longer used', (): void => {
      useFakeClock();

      const fixture = setup(resolving);

      appUses(fixture);
      rewrite(fixture.workspace.file(PLUGIN), 'export const plugin = 1;\n');
      vi.advanceTimersByTime(1);
      validateModel(fixture.model);

      const uses = appUses(fixture);

      assert.equal(uses['resolved-only'], undefined);
    });
  });

  describe('GIVEN a source file deleted after the first read', (): void => {
    it('WHEN the model is revalidated THEN its imports are gone', (): void => {
      useFakeClock();

      const fixture = setup();

      appUses(fixture);
      rmSync(fixture.workspace.file(SUB));
      vi.advanceTimersByTime(1);
      validateModel(fixture.model);

      const uses = appUses(fixture);

      assert.equal(uses['lodash'], undefined);
    });
  });
});
