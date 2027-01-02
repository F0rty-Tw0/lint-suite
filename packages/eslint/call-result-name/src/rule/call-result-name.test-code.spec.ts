import { join } from 'node:path';

import { writeFiles, writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { Linter } from 'eslint';
import tseslint from 'typescript-eslint';
import { afterAll, describe, expect, it } from 'vitest';

import plugin from '../index.ts';

const CALL_READ = 'use(find(id).title);';
const MANIFESTS = ['package.json', 'apps/shop/package.json', 'apps/shop-e2e/package.json', 'libs/testing/package.json'];

const { directory, dispose } = writeTempWorkspace({});
// The workspace lies in a folder named `test`, which must not count as a test folder.
const workspace = join(directory, 'test', 'shop');
const paths = ['nx.json', ...MANIFESTS];
const files = paths.map((path): [string, string] => [path, '{}']);

writeFiles(workspace, Object.fromEntries(files));

const languageOptions: Linter.LanguageOptions = { parser: tseslint.parser };
const plugins = { 'call-result-name': plugin };
const rules: Linter.RulesRecord = { 'call-result-name/call-result-name': 'error' };
const config: Linter.Config = { files: ['**/*.ts'], languageOptions, plugins, rules };

/** The rules that report a read from a call in `file` when ESLint runs in `folder`; both are below the workspace root. */
const reportedRules = (folder: string, file: string): (string | null)[] => {
  const linter = new Linter({ cwd: join(workspace, folder) });
  const messages = linter.verify(CALL_READ, config, { filename: join(workspace, file) });

  return messages.map(({ ruleId }) => ruleId);
};

describe('FEATURE: call-result-name in test code', () => {
  afterAll(dispose);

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

      expect(reported).toStrictEqual(['call-result-name/call-result-name']);
    });
  });
});
