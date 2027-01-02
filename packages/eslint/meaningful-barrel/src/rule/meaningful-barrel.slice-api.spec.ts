import { writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import type { RuleTester } from 'eslint';
import { afterAll } from 'vitest';

import { reportAt, rule, ruleTester } from './test/utils/rule-under-test.spec.util.ts';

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

const API_INDEX = 'src/users/api/index.ts';
const ONE_FILE = "export { a } from './a';";

const validCase = (path: string, code: string): RuleTester.ValidTestCase => {
  const testCase: RuleTester.ValidTestCase = { name: `accepts in ${path}: ${code}`, filename: file(path), code };

  return testCase;
};

const invalidCase = (path: string): RuleTester.InvalidTestCase => {
  const errors = [reportAt('singleFile', './a', 1)];
  const testCase: RuleTester.InvalidTestCase = { name: `reports one file in ${path}`, filename: file(path), code: ONE_FILE, errors };

  return testCase;
};

const OTHER_BARRELS = [
  'src/users/index.ts',
  'src/users/api/index.js',
  'src/users/api/test/index.ts',
  'src/users/data-access/api/index.ts',
  'src/formats/api/index.ts',
  'library/src/lib/users/api/index.ts',
  'single/src/orders/api/index.ts'
];

const valid: RuleTester.ValidTestCase[] = [
  validCase(API_INDEX, ONE_FILE),
  validCase(API_INDEX, "export * from './a';"),
  validCase(API_INDEX, "export * from './a';\nexport { b } from './b';"),
  validCase('web/src/app/users/api/index.ts', ONE_FILE)
];

const invalid = OTHER_BARRELS.map(invalidCase);

ruleTester.run('meaningful-barrel/meaningful-barrel in the API of a slice', rule, { valid, invalid });
