import { join } from 'node:path';

import { LINTER_CONFIG_STUB } from '@lint-suite/rule-test-support/stubs/linter-config.stub.ts';
import { writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import { Linter } from 'eslint';
import { afterAll, describe, expect, it } from 'vitest';

import plugin from '../index.ts';

const CODE = 'export type Order = { readonly id: string };';

// No file marks a workspace root, so only the working directory tells which folders belong to the code.
const MANIFESTS = [
  'package.json',
  'libs/common/package.json',
  'libs/orders/package.json',
  'test/fixtures/package.json',
  'test/fixtures/app/package.json'
];
const files = MANIFESTS.map((path): [string, string] => [path, '{}']);
const { directory, dispose } = writeTempWorkspace(Object.fromEntries(files));

const plugins = { 'type-placement': plugin };
const rules: Linter.RulesRecord = { 'type-placement/type-placement': 'error' };
const config: Linter.Config = { ...LINTER_CONFIG_STUB, plugins, rules };

/** The messages for `file` when ESLint runs in the folder that holds all projects. */
const reportedMessages = (file: string): (string | undefined)[] => {
  const linter = new Linter({ cwd: directory });
  const messages = linter.verify(CODE, config, { filename: join(directory, file) });

  return messages.map(({ messageId }) => messageId);
};

describe('FEATURE: type-placement in a project below another project', () => {
  afterAll(dispose);

  describe('GIVEN a folder with its own package.json and no workspace root', () => {
    it.each(['test/fixtures/order.ts', 'test/fixtures/app/src/order.ts', 'libs/common/src/order.type.ts'])(
      'WHEN %s is linted THEN it has no report',
      (file) => {
        const reported = reportedMessages(file);

        expect(reported).toStrictEqual([]);
      }
    );

    it('WHEN libs/orders/src/order.type.ts is linted THEN its type is reported', () => {
      const reported = reportedMessages('libs/orders/src/order.type.ts');

      expect(reported).toStrictEqual(['typeOutsideTypeFile']);
    });
  });
});
