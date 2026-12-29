import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { Linter } from 'eslint';
import tseslint from 'typescript-eslint';
import { afterAll, describe, expect, it } from 'vitest';

import plugin from '../index.ts';

const LONG_CALLBACK = 'run(() => { a(); b(); });';
const MANIFESTS = ['package.json', 'apps/shop/package.json', 'apps/shop-e2e/package.json', 'libs/testing/package.json'];

const temporary = mkdtempSync(join(tmpdir(), 'lint-suite-named-callback-'));
const directory = realpathSync(temporary);
// The workspace lies in a folder named `test`, which must not count as a test folder.
const workspace = join(directory, 'test', 'shop');

for (const path of ['nx.json', ...MANIFESTS]) {
  const file = join(workspace, path);

  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, '{}');
}

const languageOptions: Linter.LanguageOptions = { parser: tseslint.parser };
const plugins = { 'named-callback': plugin };
const rules: Linter.RulesRecord = { 'named-callback/named-callback': 'error' };
const config: Linter.Config = { files: ['**/*.ts'], languageOptions, plugins, rules };

/** The rules that report a long callback in `file` when ESLint runs in `folder`; both are below the workspace root. */
const reportedRules = (folder: string, file: string): (string | null)[] => {
  const linter = new Linter({ cwd: join(workspace, folder) });
  const messages = linter.verify(LONG_CALLBACK, config, { filename: join(workspace, file) });

  return messages.map(({ ruleId }) => ruleId);
};

describe('FEATURE: named-callback in test code', () => {
  afterAll(() => {
    rmSync(directory, { force: true, recursive: true });
  });

  describe('GIVEN a file in a test folder below the workspace root', () => {
    it.each([
      ['apps/shop-e2e', 'apps/shop-e2e/src/pages/login.ts'],
      ['libs/testing', 'libs/testing/src/build.ts'],
      ['.', 'apps/shop-e2e/src/pages/login.ts'],
      ['apps/shop', 'apps/shop/src/test/build.ts']
    ])('WHEN ESLint runs in %s THEN %s has no report', (folder, file) => {
      const reported = reportedRules(folder, file);

      expect(reported).toStrictEqual([]);
    });
  });

  describe('GIVEN a file in no test folder', () => {
    it.each([
      ['apps/shop', 'apps/shop/src/login.ts'],
      ['.', 'apps/shop/src/login.ts']
    ])('WHEN ESLint runs in %s THEN %s has a report', (folder, file) => {
      const reported = reportedRules(folder, file);

      expect(reported).toStrictEqual(['named-callback/named-callback']);
    });
  });
});
