import { writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import type { RuleTester } from 'eslint';
import { afterAll } from 'vitest';

import { rule, ruleTester } from './test/utils/rule-under-test.spec.util.ts';

const { file, dispose } = writeTempWorkspace({
  'pnpm-workspace.yaml': 'packages: []\n',
  'package.json': '{}',
  'src/orders/feature/orders.ts': '',
  'src/orders/api/index.ts': '',
  'src/shell/server.ts': '',
  'src/users/common/user.type.ts': 'export type User = string;',
  'src/users/data-access/users.db.ts': 'export const findUser = 1;\nexport const a = 1;\nexport default 1;',
  'single/src/users/data-access/users.db.ts': '',
  'library/src/lib/orders/feature/orders.ts': '',
  'library/src/lib/users/feature/users.ts': ''
});

afterAll(dispose);

const API_INDEX = 'src/users/api/index.ts';

const NOT_RE_EXPORT =
  'users/api/index.ts may only re-export by name. Put this code in its layer folder, and export it here with `export { … } from`.';

const EXPORT_ALL = 'Name what users/api/index.ts exports: `export *` shows other slices everything.';

const EXTRA_FILE = "'users/api/' may hold only index.ts. Put this code in its layer folder and export it from users/api/index.ts.";

const FROM_DB = "from '../data-access/users.db.ts';";

const validCase = (path: string, code: string): RuleTester.ValidTestCase => {
  const testCase: RuleTester.ValidTestCase = { name: `accepts in ${path}: ${code}`, filename: file(path), code };

  return testCase;
};

const invalidCase = (path: string, code: string, messages: string[]): RuleTester.InvalidTestCase => {
  const errors = messages.map((message): RuleTester.TestCaseError => {
    const result: RuleTester.TestCaseError = { message };

    return result;
  });
  const testCase: RuleTester.InvalidTestCase = { name: `reports in ${path}: ${code}`, filename: file(path), code, errors };

  return testCase;
};

const ALLOWED = [
  '',
  'export {};',
  `export { findUser } ${FROM_DB}`,
  `export { findUser as loadUser } ${FROM_DB}`,
  `export { findUser as default } ${FROM_DB}`,
  `export { default as users } ${FROM_DB}`,
  "export type { User } from '../common/user.type.ts';",
  `import { findUser } ${FROM_DB}\nexport { findUser };`,
  `import { findUser as find } ${FROM_DB}\nexport { find as loadUser };`,
  `import users ${FROM_DB}\nexport { users };`,
  "import type { User } from '../common/user.type.ts';\nexport type { User };",
  'export { missing };'
];

const allowedStatements = ALLOWED.map((code) => validCase(API_INDEX, code));

const EXPORT_ALL_CODES = [
  `export * ${FROM_DB}`,
  `export type * ${FROM_DB}`,
  `export * as users ${FROM_DB}`,
  `export type * as users ${FROM_DB}`,
  `import * as users ${FROM_DB}`,
  `import * as users ${FROM_DB}\nexport { users };`,
  `import type * as users ${FROM_DB}`,
  `import first, * as users ${FROM_DB}`
];

const exportAllStatements = EXPORT_ALL_CODES.map((code) => invalidCase(API_INDEX, code, [EXPORT_ALL]));

const OTHER_CODES = [
  `import { findUser } ${FROM_DB}`,
  `import { findUser, a } ${FROM_DB}\nexport { findUser };`,
  "import '../data-access/users.db.ts';",
  `import {} ${FROM_DB}`,
  `export {} ${FROM_DB}`,
  'const a = 1;\nexport { a };',
  'export const a = 1;',
  'export type Name = string;',
  'export function findUser() {}',
  'export default 1;',
  "import users = require('../data-access/users.db.ts');",
  "export import users = require('../data-access/users.db.ts');",
  'console.log(1);',
  "'use strict';",
  'export = 1;',
  'export as namespace Users;',
  "declare module 'users' {}"
];

const otherStatements = OTHER_CODES.map((code) => invalidCase(API_INDEX, code, [NOT_RE_EXPORT]));

const EXTRA_FILES = [
  'src/users/api/find-user.ts',
  'src/users/api/index.js',
  'src/users/api/index.spec.ts',
  'src/users/api/test/x.ts',
  'src/users/api/data-access/index.ts'
];

const extraFiles = EXTRA_FILES.map((path) =>
  invalidCase(path, "\n\nimport { a } from '../../orders/feature/orders.ts';\nexport * from './b';", [EXTRA_FILE])
);

const extraFileLocation: RuleTester.TestCaseError = { messageId: 'apiExtraFile', line: 1, column: 1 };

const PAST_THE_API = [
  "export * from '../../orders/feature/orders.ts';",
  "import orders = require('../../orders/feature/orders.ts');",
  "export import more = require('../../orders/feature/orders.ts');",
  "export { server } from '../../shell/server.ts';"
];

const crossSliceError: RuleTester.TestCaseError = { messageId: 'crossSliceImport' };
const shellError: RuleTester.TestCaseError = { messageId: 'shellImport' };
const PAST_THE_API_ERRORS = [crossSliceError, crossSliceError, crossSliceError, shellError];

const valid: RuleTester.ValidTestCase[] = [
  ...allowedStatements,
  validCase('src/users/data-access/api/index.ts', 'export const a = 1;'),
  validCase('src/users/data-access/api/find-user.ts', 'export const a = 1;'),
  validCase('src/shell/api/index.ts', 'export const a = 1;'),
  validCase('single/src/users/api/index.ts', 'export const a = 1;'),
  validCase('single/src/users/api/find-user.ts', 'export const a = 1;'),
  validCase('library/src/lib/users/api/index.ts', 'export const a = 1;'),
  validCase('library/src/lib/users/api/find-user.ts', 'export const a = 1;')
];

const invalid: RuleTester.InvalidTestCase[] = [
  ...exportAllStatements,
  ...otherStatements,
  ...extraFiles,
  {
    name: 'reports an extra file at its first line',
    filename: file('src/users/api/find-user.ts'),
    code: '\n\nexport const a = 1;',
    errors: [extraFileLocation]
  },
  invalidCase(API_INDEX, `const a = 1;\nexport * ${FROM_DB}\nlet b;`, [NOT_RE_EXPORT, EXPORT_ALL, NOT_RE_EXPORT]),
  {
    name: 'reports a source past the API once',
    filename: file(API_INDEX),
    code: PAST_THE_API.join('\n'),
    errors: PAST_THE_API_ERRORS
  }
];

ruleTester.run('no-cross-slice-import/no-cross-slice-import in the folder api', rule, { valid, invalid });
