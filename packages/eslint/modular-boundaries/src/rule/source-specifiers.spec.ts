import assert from 'node:assert/strict';

import type { FixtureWorkspace } from '@lint-suite/rule-test-support/common/fixture-workspace.type.ts';
import { writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { describe, it, onTestFinished } from 'vitest';

import { readResolvedSpecifiers, readSpecifiers } from './source-specifiers.ts';

const SOURCE = "import 'a';\nexport const b = import.meta.resolve('b');\n";

const sourceWorkspace = (): FixtureWorkspace => {
  const workspace = writeTempWorkspace({ 'index.ts': SOURCE });

  onTestFinished(workspace.dispose);

  return workspace;
};

describe('FEATURE: source specifiers read through the file cache', (): void => {
  describe('GIVEN a file that does not exist', (): void => {
    it('WHEN its specifiers are read THEN null is returned', (): void => {
      const workspace = sourceWorkspace();
      const missing = workspace.file('missing.ts');

      assert.equal(readSpecifiers(missing), null);
    });

    it('WHEN its resolved specifiers are read THEN null is returned', (): void => {
      const workspace = sourceWorkspace();
      const missing = workspace.file('missing.ts');

      assert.equal(readResolvedSpecifiers(missing), null);
    });
  });

  describe('GIVEN a TSX file that calls a method named require', (): void => {
    it('WHEN its specifiers are read THEN the file is parsed as TSX', (): void => {
      const source = "const view = <p>a {cache.require('a')}</p>; require('b');";
      const workspace = writeTempWorkspace({ 'view.tsx': source });

      onTestFinished(workspace.dispose);

      const file = workspace.file('view.tsx');

      assert.deepEqual(readSpecifiers(file), ['b']);
    });
  });

  describe('GIVEN an unchanged file read twice', (): void => {
    it('WHEN its specifiers are read THEN the cached array is returned', (): void => {
      const workspace = sourceWorkspace();
      const file = workspace.file('index.ts');
      const first = readSpecifiers(file);

      assert.deepEqual(first, ['a']);
      assert.equal(readSpecifiers(file), first);
    });

    it('WHEN its resolved specifiers are read THEN the cached array is returned', (): void => {
      const workspace = sourceWorkspace();
      const file = workspace.file('index.ts');
      const first = readResolvedSpecifiers(file);

      assert.deepEqual(first, ['b']);
      assert.equal(readResolvedSpecifiers(file), first);
    });
  });
});
