import { join } from 'node:path';

import { LINTER_CONFIG_STUB } from '@lint-suite/rule-test-support/stubs/linter-config.stub.ts';
import { writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { Linter } from 'eslint';
import { afterAll, describe, expect, it } from 'vitest';

import plugin from '../index.ts';

const CODE = 'export const value = 1;';

// No file marks a workspace root, so only the working directory tells which folders belong to the code.
const MANIFESTS = ['package.json', 'helpers/package.json', 'libs/testing/package.json', 'test/fixtures/app/package.json'];
const files = MANIFESTS.map((path): [string, string] => [path, '{}']);
const { directory, dispose } = writeTempWorkspace(Object.fromEntries(files));

const plugins = { 'test-file-shape': plugin };
const rules: Linter.RulesRecord = { 'test-file-shape/test-file-shape': 'error' };
const config: Linter.Config = { ...LINTER_CONFIG_STUB, plugins, rules };

/** The messages for `file` when ESLint runs in the folder that holds all projects. */
const reportedMessages = (file: string): (string | undefined)[] => {
  const linter = new Linter({ cwd: directory });
  const messages = linter.verify(CODE, config, { filename: join(directory, file) });

  return messages.map(({ messageId }) => messageId);
};

describe('FEATURE: test-file-shape in a project below another project', () => {
  afterAll(dispose);

  describe('GIVEN a folder with its own package.json and no workspace root', () => {
    it.each(['libs/testing/src/lib/fixtures/user.ts', 'test/fixtures/app/src/fixtures/user.ts'])(
      'WHEN %s is linted THEN it has no report',
      (file) => {
        const reported = reportedMessages(file);

        expect(reported).toStrictEqual([]);
      }
    );

    it('WHEN helpers/src/user.ts is linted THEN the folder is reported', () => {
      const reported = reportedMessages('helpers/src/user.ts');

      expect(reported).toStrictEqual(['forbiddenTestFile']);
    });
  });
});
