import assert from 'node:assert/strict';

import { ruleTesterOf } from '@lint-suite/rule-test-support/utils/rule-tester.spec.util.ts';
import { writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import type { RuleTester } from 'eslint';
import { afterAll } from 'vitest';

import plugin from '../index.ts';

const rule = plugin.rules?.['type-placement'];

assert.ok(rule);

const ruleTester = ruleTesterOf();

const { file, dispose } = writeTempWorkspace({
  'src/orders/feature/orders.ts': '',
  'src/users/data-access/users.ts': '',
  'src/teams/ui/team.ts': '',
  'src/teams/api.ts': '',
  'src/formats/date.ts': '',
  'web/src/app/orders/feature/orders.ts': '',
  'web/src/app/users/feature/users.ts': '',
  'library/src/lib/orders/feature/orders.ts': '',
  'library/src/lib/users/feature/users.ts': '',
  'single/src/orders/feature/orders.ts': ''
});

afterAll(dispose);

const ORDERS = 'src/orders/feature/orders.ts';

const validCase = (path: string, source: string): RuleTester.ValidTestCase => {
  const code = `import type { User } from '${source}';`;
  const testCase: RuleTester.ValidTestCase = { name: `accepts ${source} in ${path}`, filename: file(path), code };

  return testCase;
};

const invalidCase = (path: string, source: string): RuleTester.InvalidTestCase => {
  const code = `import type { User } from '${source}';`;
  const data = { source };
  const errors: RuleTester.TestCaseError[] = [{ messageId: 'typeImportNotFromTypeFile', data }];
  const testCase: RuleTester.InvalidTestCase = { name: `reports ${source} in ${path}`, filename: file(path), code, errors };

  return testCase;
};

const aliasOptions = [{ internalPatterns: ['^@shop/'] }];
const aliasCase = invalidCase(ORDERS, '@shop/users/api');

const valid: RuleTester.ValidTestCase[] = [
  validCase(ORDERS, '../../users/api'),
  validCase(ORDERS, '../../users/api/index'),
  validCase(ORDERS, '../../users/api/index.ts'),
  validCase(ORDERS, '../../teams/api/index.ts'),
  validCase('src/main.ts', './users/api'),
  validCase('src/shared/user-name.ts', '../users/api'),
  validCase('web/src/app/orders/feature/orders.ts', '../../users/api')
];

const invalid: RuleTester.InvalidTestCase[] = [
  invalidCase(ORDERS, '../../users'),
  invalidCase(ORDERS, '../../users/api/'),
  invalidCase(ORDERS, '../../users/api/index.js'),
  invalidCase(ORDERS, '../../users/api/find-user'),
  invalidCase(ORDERS, '../../users/data-access/api'),
  invalidCase(ORDERS, '../../teams/api'),
  invalidCase(ORDERS, '../../formats/api'),
  invalidCase('library/src/lib/orders/feature/orders.ts', '../../users/api'),
  invalidCase('single/src/main.ts', './orders/api'),
  { ...aliasCase, options: aliasOptions }
];

ruleTester.run('type-placement/type-placement from the API of a slice', rule, { valid, invalid });
