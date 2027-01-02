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
  'src/users/data-access/users.ts': '',
  'src/teams/ui/team.ts': '',
  'src/teams/api.ts': ''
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

const rule = plugin.rules?.['type-placement'];

assert.ok(rule);

const ruleTester = ruleTesterOf();

afterAll(dispose);

const FILES = ['C:\\repo\\src\\orders\\feature\\orders.ts', '\\\\server\\repo\\src\\orders\\feature\\orders.ts'];

const validCase = (filename: string): RuleTester.ValidTestCase => {
  const testCase: RuleTester.ValidTestCase = { filename, code: "import type { User } from '../../users/api';" };

  return testCase;
};

const invalidCase = (filename: string): RuleTester.InvalidTestCase => {
  const errors = [{ messageId: 'typeImportNotFromTypeFile' }];
  const testCase: RuleTester.InvalidTestCase = { filename, code: "import type { Team } from '../../teams/api';", errors };

  return testCase;
};

const valid = FILES.map(validCase);
const invalid = FILES.map(invalidCase);

ruleTester.run('type-placement/type-placement on Windows', rule, { valid, invalid });
