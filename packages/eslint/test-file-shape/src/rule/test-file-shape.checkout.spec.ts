import { join } from 'node:path';

import { writeFiles, writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import type { RuleTester } from 'eslint';
import { afterAll } from 'vitest';

import { rule, ruleTester } from './test/utils/rule-under-test.spec.util.ts';

const { directory, dispose } = writeTempWorkspace({});
const CODE = 'export const value = 1;';

/** A workspace in a folder named `parent`, which must not count as a folder of the code. */
const checkoutBelow = (parent: string): string => {
  const root = join(directory, parent, 'repo');

  writeFiles(root, { 'nx.json': '{}', 'package.json': '{}', 'libs/orders/project.json': '{}', 'libs/testing/project.json': '{}' });

  return root;
};

const belowHelpers = checkoutBelow('helpers');
const belowTesting = checkoutBelow('testing');

const forbiddenTestFileError = (shape: string): RuleTester.TestCaseError => {
  const data = { shape };
  const error: RuleTester.TestCaseError = { messageId: 'forbiddenTestFile', data };

  return error;
};

const rejectedAtRoot = (file: string, shape: string): RuleTester.InvalidTestCase => {
  const testCase: RuleTester.InvalidTestCase = {
    name: `rejects ${file} in the root of the workspace`,
    filename: join(belowHelpers, file),
    code: CODE,
    errors: [forbiddenTestFileError(shape)]
  };

  return testCase;
};

const acceptedAtRoot = (file: string): RuleTester.ValidTestCase => {
  const testCase: RuleTester.ValidTestCase = {
    name: `accepts ${file} in the root of the workspace`,
    filename: join(belowHelpers, file),
    code: CODE
  };

  return testCase;
};

const stubTypeError: RuleTester.TestCaseError = { messageId: 'stubType' };
const mockReturnTypeError: RuleTester.TestCaseError = { messageId: 'mockReturnType' };

const valid: RuleTester.ValidTestCase[] = [
  {
    name: 'accepts a source file in a checkout below a folder named helpers',
    filename: join(belowHelpers, 'libs/orders/src/user.ts'),
    code: CODE
  },
  {
    name: 'accepts a fixture in a library named testing',
    filename: join(belowHelpers, 'libs/testing/src/lib/fixtures/user.ts'),
    code: CODE
  },
  acceptedAtRoot('test/fixtures/a.ts'),
  acceptedAtRoot('test/utils/a.spec.util.ts')
];

const invalid: RuleTester.InvalidTestCase[] = [
  {
    name: 'rejects a fixture outside test/fixtures/ in a checkout below a folder named testing',
    filename: join(belowTesting, 'libs/orders/src/fixtures/user.ts'),
    code: CODE,
    errors: [forbiddenTestFileError('fixtures/ outside test/fixtures/')]
  },
  rejectedAtRoot('__mocks__/user.ts', '__mocks__/'),
  rejectedAtRoot('helpers/user.ts', 'helpers/'),
  rejectedAtRoot('common/stubs/user.ts', 'common/stubs/'),
  rejectedAtRoot('fixtures/user.ts', 'fixtures/ outside test/fixtures/'),
  {
    name: 'checks the exports of a stub in testing/ in the root of the workspace',
    filename: join(belowHelpers, 'testing/user.stub.ts'),
    code: 'export const USER_STUB = 1;',
    errors: [stubTypeError]
  },
  {
    name: 'checks the exports of a stub in test/stubs/ in the root of the workspace',
    filename: join(belowHelpers, 'test/stubs/user.stub.ts'),
    code: 'export const USER_STUB = 1;',
    errors: [stubTypeError]
  },
  {
    name: 'checks the exports of a mock in test/mocks/ in the root of the workspace',
    filename: join(belowHelpers, 'test/mocks/user.mock.ts'),
    code: 'export const userMock = () => 1;',
    errors: [mockReturnTypeError]
  }
];

afterAll(dispose);

ruleTester.run('test-file-shape in a checkout', rule, { valid, invalid });
