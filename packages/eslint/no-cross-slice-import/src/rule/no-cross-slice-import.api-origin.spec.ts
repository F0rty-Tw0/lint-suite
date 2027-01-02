import { mkdirSync, symlinkSync } from 'node:fs';

import { writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import type { RuleTester } from 'eslint';
import { afterAll } from 'vitest';

import { rule, ruleTester } from './test/utils/rule-under-test.spec.util.ts';

const USERS_BARREL = `
export { formatDate } from '../../shared/format-date.ts';
export { findUser } from './users.db.ts';
export { useState } from 'some-package';
export { loop } from './index.ts';
`;

const { directory, file, dispose } = writeTempWorkspace({
  'pnpm-workspace.yaml': 'packages: []\n',
  'package.json': '{}',
  'tsconfig.json': '{ "compilerOptions": { "module": "preserve", "paths": { "~/*": ["./src/*"] } } }',
  'libs/core/package.json': '{ "name": "@app/core", "exports": "./index.ts" }',
  'libs/core/index.ts': 'export const coreValue = 1;',
  'node_modules/some-package/package.json': '{ "name": "some-package", "types": "./index.d.ts" }',
  'node_modules/some-package/index.d.ts': 'export declare const useState: number;',
  'src/shared/format-date.ts': "export const formatDate = (): string => '';\nexport default 1;",
  'src/shell/server.ts': '',
  'src/orders/api/index.ts': "export { findOrder } from '../data-access/orders.db.ts';",
  'src/orders/data-access/orders.db.ts': 'export const findOrder = 1;',
  'src/users/data-access/index.ts': USERS_BARREL,
  'src/users/data-access/users.db.ts': 'export const findUser = 1;',
  'src/users-old/data-access/old.db.ts': 'export const oldUser = 1;',
  'src/users-old.ts': 'export const older = 1;'
});

mkdirSync(file('node_modules/@app'));
symlinkSync(file('libs/core'), file('node_modules/@app/core'), 'junction');
symlinkSync(directory, file('linked'), 'junction');
afterAll(dispose);

const API_INDEX = 'src/users/api/index.ts';
const LINKED_API_INDEX = 'linked/src/users/api/index.ts';

const validCase = (code: string, path: string = API_INDEX): RuleTester.ValidTestCase => {
  const testCase: RuleTester.ValidTestCase = { name: `accepts in ${path}: ${code}`, filename: file(path), code };

  return testCase;
};

type ForeignName = {
  readonly name: string;
  readonly origin: string;
  readonly column?: number;
};

const invalidCase = (code: string, foreign: ForeignName, path: string = API_INDEX): RuleTester.InvalidTestCase => {
  const { name, origin, column = 10 } = foreign;
  const message = `'${name}' comes from '${origin}', not from slice 'users'. An API exports only what its own slice declares.`;
  const errors = [{ message, line: 1, column }];
  const testCase: RuleTester.InvalidTestCase = { name: `reports in ${path}: ${code}`, filename: file(path), code, errors };

  return testCase;
};

const FORMAT_DATE: ForeignName = { name: 'formatDate', origin: 'src/shared/format-date.ts' };
const FORMAT_DEFAULT: ForeignName = { name: 'default', origin: 'src/shared/format-date.ts' };

const valid: RuleTester.ValidTestCase[] = [
  validCase("export { findUser } from '../data-access/users.db.ts';"),
  validCase("export { findUser } from '../data-access';"),
  validCase("import { findUser } from '~/users/data-access';\nexport { findUser };"),
  validCase("export { findUser } from '../data-access';", LINKED_API_INDEX),
  validCase("export { missing } from '../data-access/users.db.ts';"),
  validCase("export { missing } from '../data-access/missing.ts';"),
  validCase("export { missing } from '../../shared/missing.ts';"),
  validCase("export { useState } from '../data-access';"),
  validCase("export { loop } from '../data-access';")
];

const invalid: RuleTester.InvalidTestCase[] = [
  invalidCase("export { formatDate } from '../../shared/format-date.ts';", FORMAT_DATE),
  invalidCase("export { formatDate as date } from '../../shared/format-date.ts';", FORMAT_DATE),
  invalidCase("export { formatDate } from '../data-access';", FORMAT_DATE),
  invalidCase("export { formatDate } from '../data-access';", FORMAT_DATE, LINKED_API_INDEX),
  invalidCase("export { formatDate } from '~/shared/format-date';", FORMAT_DATE),
  invalidCase("import { formatDate } from '../../shared/format-date.ts';\nexport { formatDate };", FORMAT_DATE),
  invalidCase("import date from '../../shared/format-date.ts';\nexport { date };", { ...FORMAT_DEFAULT, column: 8 }),
  invalidCase("export { default as date } from '../../shared/format-date.ts';", FORMAT_DEFAULT),
  invalidCase("export { findOrder } from '../../orders/api';", {
    name: 'findOrder',
    origin: 'src/orders/data-access/orders.db.ts'
  }),
  invalidCase("export { oldUser } from '~/users-old/data-access/old.db.ts';", {
    name: 'oldUser',
    origin: 'src/users-old/data-access/old.db.ts'
  }),
  invalidCase("export { older } from '../../users-old.ts';", { name: 'older', origin: 'src/users-old.ts' }),
  invalidCase("export { server } from '~/shell/server';", { name: 'server', origin: 'src/shell/server.ts' }),
  invalidCase("export { coreValue } from '@app/core';", { name: 'coreValue', origin: 'libs/core/index.ts' }),
  invalidCase("export { missing } from '../../shared/format-date.ts';", { ...FORMAT_DATE, name: 'missing' }),
  invalidCase("export { useState } from 'some-package';", { name: 'useState', origin: 'some-package' }),
  invalidCase("export { join } from 'node:path';", { name: 'join', origin: 'node:path' }),
  invalidCase("export { unknown } from '@unknown/alias';", { name: 'unknown', origin: '@unknown/alias' })
];

const namesErrors: RuleTester.TestCaseError[] = [
  { messageId: 'apiForeignName', line: 1 },
  { messageId: 'apiForeignName', line: 2 },
  { messageId: 'apiForeignName', line: 2 }
];

const twoNames: RuleTester.InvalidTestCase = {
  name: 'reports each name that comes from elsewhere',
  filename: file(API_INDEX),
  code: "export { formatDate, findUser, useState } from '../data-access';\nexport { a, b } from 'some-package';",
  errors: namesErrors
};

const allInvalid = [...invalid, twoNames];

ruleTester.run('no-cross-slice-import/no-cross-slice-import with names of other folders', rule, { valid, invalid: allInvalid });
