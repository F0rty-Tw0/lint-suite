import assert from 'node:assert/strict';

import { afterAll, describe, it } from 'vitest';

import { copyFixtureWorkspace } from '../test/utils/fixture-workspace.spec.util.ts';
import { buildWorkspaceModel } from '../workspace-model.ts';
import { usedPackageName } from './used-package-name.util.ts';

const pnpm = copyFixtureWorkspace('deps-pnpm');

afterAll((): void => {
  pnpm.dispose();
});

const model = buildWorkspaceModel(pnpm.directory);
const SUB = pnpm.file('packages/app/src/sub.ts');
const app = model.projects.find((project) => project.id === '@deps/app');

const nameFromSub = (specifier: string): string | undefined => {
  assert.ok(app);

  return usedPackageName(specifier, SUB, model, app);
};

describe('FEATURE: package name a specifier uses', (): void => {
  describe('GIVEN a file of the app project', (): void => {
    it('WHEN the specifier is an npm name THEN it is the name', (): void => {
      assert.equal(nameFromSub('left-pad'), 'left-pad');
    });

    it('WHEN the specifier is a scoped sub-path THEN it is the package name', (): void => {
      assert.equal(nameFromSub('@scope/pkg/sub'), '@scope/pkg');
    });

    it('WHEN the specifier names another workspace package THEN it is that package name', (): void => {
      assert.equal(nameFromSub('@deps/lib'), '@deps/lib');
    });

    it('WHEN the specifier names the app itself THEN it is no use', (): void => {
      assert.equal(nameFromSub('@deps/app'), undefined);
    });

    it('WHEN the specifier is relative, an alias or a builtin THEN it is no use', (): void => {
      const specifiers = ['./local', '@alias/lib', 'node:fs'];
      const names = specifiers.map(nameFromSub);

      assert.deepEqual(names, [undefined, undefined, undefined]);
    });
  });
});
