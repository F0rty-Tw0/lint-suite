import assert from 'node:assert/strict';

import { ruleTesterOf } from '@lint-suite/rule-test-support/utils/rule-tester.spec.util.ts';
import { writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import type { RuleTester } from 'eslint';
import { afterAll } from 'vitest';

import plugin from '../index.ts';

const rule = plugin.rules?.['file-kind-placement'];

assert.ok(rule);

const ruleTester = ruleTesterOf();

const { file, dispose } = writeTempWorkspace({
  'src/orders/feature/orders.ts': '',
  'src/users/data-access/users.ts': '',
  'src/formats/date.ts': '',
  'web/src/app/orders/feature/orders.ts': '',
  'web/src/app/users/feature/users.ts': '',
  'library/src/lib/orders/feature/orders.ts': '',
  'library/src/lib/users/feature/users.ts': '',
  'single/src/orders/feature/orders.ts': ''
});

afterAll(dispose);

const API_INDEXES = ['src/users/api/index.ts', 'web/src/app/users/api/index.ts'];

const OTHER_FILES = [
  'src/users/index.ts',
  'src/users/api.ts',
  'src/users/api/find-user.ts',
  'src/users/api/index.js',
  'src/users/api/models/index.ts',
  'src/formats/api/index.ts',
  'library/src/lib/users/api/index.ts',
  'single/src/orders/api/index.ts'
];

const withPlaces = (path: string, filesWithoutLayer: string[]): RuleTester.ValidTestCase => {
  const options = [{ filesWithoutLayer }];
  const name = `${path} with the places [${filesWithoutLayer.join(', ')}]`;
  const testCase: RuleTester.ValidTestCase = { name, code: 'export {};', filename: file(path), options };

  return testCase;
};

const reported = (path: string): RuleTester.InvalidTestCase => {
  const errors: RuleTester.TestCaseError[] = [{ messageId: 'noLayer', line: 1, column: 1 }];
  const withEmptyList = withPlaces(path, []);
  const testCase: RuleTester.InvalidTestCase = { ...withEmptyList, errors };

  return testCase;
};

const withoutPlaces = API_INDEXES.map((path) => withPlaces(path, []));
const withOtherPlace = API_INDEXES.map((path) => withPlaces(path, ['**/src/main.ts']));
const valid = [...withoutPlaces, ...withOtherPlace];
const invalid = OTHER_FILES.map(reported);

ruleTester.run('file-kind-placement/file-kind-placement in the API of a slice', rule, { valid, invalid });
