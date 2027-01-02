import type * as nodeFs from 'node:fs';

import type { RuleTester } from 'eslint';
import { vi } from 'vitest';

import { fixtureFile, rule, ruleTester } from './test/utils/rule-under-test.spec.util.ts';

type NodeFs = typeof nodeFs;

type ReadOptions = {
  readonly withFileTypes: true;
};

/** `join` makes one slash of the two that start a network path. */
const WINDOWS_REPO = /^(?:C:|\/{1,2}server)\/repo/;

/** Shows the fixture `server` as a folder on a drive and on a network share of Windows. */
vi.mock('node:fs', async (importOriginal): Promise<object> => {
  const fileSystem = await importOriginal<NodeFs>();
  const readdirSync = (path: string, options: ReadOptions): nodeFs.Dirent[] => {
    const folder = path.replaceAll('\\', '/').replace(WINDOWS_REPO, fixtureFile('server'));

    return fileSystem.readdirSync(folder, options);
  };

  const mocked = { ...fileSystem, readdirSync };

  return mocked;
});

const ROOTS = ['C:\\repo\\src', '\\\\server\\repo\\src'];

const validCases = (root: string): RuleTester.ValidTestCase[] => {
  const filename = `${root}\\orders\\feature\\orders.routes.ts`;
  const sources = ['../../users/api', '../../users/api/index', '../../users/api/index.ts', '../../books'];

  return sources.map((source): RuleTester.ValidTestCase => {
    const testCase: RuleTester.ValidTestCase = { name: `accepts ${source} in ${filename}`, filename, code: `import '${source}';` };

    return testCase;
  });
};

const invalidCase = (filename: string, code: string, messageId: string): RuleTester.InvalidTestCase => {
  const errors = [{ messageId }];
  const testCase: RuleTester.InvalidTestCase = { name: `reports in ${filename}: ${code}`, filename, code, errors };

  return testCase;
};

const invalidCases = (root: string): RuleTester.InvalidTestCase[] => {
  const orders = `${root}\\orders\\feature\\orders.routes.ts`;
  const apiIndex = `${root}\\users\\api\\index.ts`;

  return [
    invalidCase(orders, "import '../../users/api/find-user';", 'crossSliceImport'),
    invalidCase(orders, "import '../../users';", 'crossSliceImport'),
    invalidCase(orders, "import '../../shell/api';", 'shellImport'),
    invalidCase(apiIndex, "export * from '../data-access/users.db';", 'apiExportAll'),
    invalidCase(apiIndex, "export { join } from 'node:path';", 'apiForeignName'),
    invalidCase(`${root}\\users\\api\\find-user.ts`, 'export {};', 'apiExtraFile')
  ];
};

const valid = ROOTS.flatMap(validCases);
const invalid = ROOTS.flatMap(invalidCases);

ruleTester.run('no-cross-slice-import/no-cross-slice-import on Windows', rule, { valid, invalid });
