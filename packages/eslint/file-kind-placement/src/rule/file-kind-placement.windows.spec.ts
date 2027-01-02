import assert from 'node:assert/strict';
import type * as nodeFs from 'node:fs';

import { ruleTesterOf } from '@lint-suite/rule-test-support/utils/rule-tester.spec.util.ts';
import { writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import type { RuleTester } from 'eslint';
import { afterAll, vi } from 'vitest';

import plugin from '../index.ts';

type NodeFs = typeof nodeFs;

type ReadOptions = {
  readonly withFileTypes: true;
};

/** `join` makes one slash of the two that start a network path. */
const WINDOWS_REPO = /^(?:C:|\/{1,2}server)\/repo/;

const { directory, dispose } = writeTempWorkspace({
  'src/orders/feature/orders.ts': '',
  'src/users/data-access/users.ts': ''
});

/** Shows the temporary workspace as a folder on a drive and on a network share of Windows. */
vi.mock('node:fs', async (importOriginal): Promise<object> => {
  const fileSystem = await importOriginal<NodeFs>();
  const readdirSync = (path: string, options: ReadOptions): nodeFs.Dirent[] => {
    const folder = path.replaceAll('\\', '/').replace(WINDOWS_REPO, directory);

    return fileSystem.readdirSync(folder, options);
  };

  const mocked = { ...fileSystem, readdirSync };

  return mocked;
});

const rule = plugin.rules?.['file-kind-placement'];

assert.ok(rule);

const ruleTester = ruleTesterOf();

afterAll(dispose);

const ROOTS = ['C:\\repo\\src', '\\\\server\\repo\\src'];
const options = [{ filesWithoutLayer: [] }];

const validCase = (root: string): RuleTester.ValidTestCase => {
  const testCase: RuleTester.ValidTestCase = { code: 'export {};', filename: `${root}\\users\\api\\index.ts`, options };

  return testCase;
};

const invalidCase = (root: string): RuleTester.InvalidTestCase => {
  const errors = [{ messageId: 'noLayer' }];
  const filename = `${root}\\users\\api\\find-user.ts`;
  const testCase: RuleTester.InvalidTestCase = { code: 'export {};', filename, options, errors };

  return testCase;
};

const valid = ROOTS.map(validCase);
const invalid = ROOTS.map(invalidCase);

ruleTester.run('file-kind-placement/file-kind-placement on Windows', rule, { valid, invalid });
