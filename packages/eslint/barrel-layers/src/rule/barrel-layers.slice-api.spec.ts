import { writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import type { RuleTester } from 'eslint';
import { afterAll } from 'vitest';

import { options, rule, ruleTester, settingsFor } from './test/utils/rule-under-test.spec.util.ts';

const USERS_API = `
import { importedFirst } from '../data-access/users.db';

export { findUser, findUser as loadUser } from '../data-access/users.db';
export { isProUser } from '../domain-logic/is-pro-user';
export type { User } from '../common/user.type';
export type { UserRow } from '../data-access/users.db';
export { countUsers } from '../data-access/index';
export { importedFirst };
`;

const SLICES: Record<string, string> = {
  'pnpm-workspace.yaml': 'packages: []\n',
  'package.json': '{}',
  'tsconfig.json': '{ "compilerOptions": { "module": "preserve" } }',
  'src/users/api/index.ts': USERS_API,
  'src/users/common/user.type.ts': 'export type User = { readonly id: string };\n',
  'src/users/data-access/index.ts': "export { countUsers } from './count-users';\n",
  'src/users/data-access/count-users.ts': 'export const countUsers = (): number => 1;\n',
  'src/users/data-access/users.db.ts':
    'export type UserRow = { readonly id: string };\nexport const findUser = (id: string): string => id;\nexport const importedFirst = 1;\n',
  'src/users/domain-logic/is-pro-user.ts': "export const isProUser = (id: string): boolean => id === '1';\n"
};

const { directory, file, dispose } = writeTempWorkspace(SLICES);
const settings = settingsFor(directory);

afterAll(dispose);

const USERS_DB = 'src/users/data-access/users.db.ts';
const PRO_USER = 'src/users/domain-logic/is-pro-user.ts';

const validCase = (layer: string, code: string): RuleTester.ValidTestCase => {
  const name = `accepts in ${layer}/: ${code}`;
  const testCase: RuleTester.ValidTestCase = { name, filename: file(`src/orders/${layer}/orders.ts`), code, options, settings };

  return testCase;
};

/** `declaredIn` is the file that the message has to name. */
const invalidCase = (layer: string, code: string, declaredIn: string): RuleTester.InvalidTestCase => {
  const name = `reports in ${layer}/: ${code}`;
  const message = new RegExp(`comes from '${declaredIn}'`);
  const errors = [{ message }];
  const testCase: RuleTester.InvalidTestCase = {
    name,
    filename: file(`src/orders/${layer}/orders.ts`),
    code,
    options,
    settings,
    errors
  };

  return testCase;
};

const valid: RuleTester.ValidTestCase[] = [
  validCase('domain-logic', "import { findUser } from '../../users/api';"),
  validCase('domain-logic', "import { loadUser } from '../../users/api/index';"),
  validCase('domain-logic', "import { countUsers } from '../../users/api/index.ts';"),
  validCase('feature', "import { isProUser } from '../../users/api';"),
  validCase('common', "import type { User } from '../../users/api';"),
  validCase('feature', "import * as users from '../../users/api'; users.isProUser('1');"),
  validCase('feature', "export { isProUser } from '../../users/api';"),
  validCase('feature', "const users = await import('../../users/api'); users.isProUser('1');"),
  validCase('feature', "let user: import('../../users/api').User;"),
  validCase('feature', "import users = require('../../users/api'); users.isProUser('1');"),
  validCase('common', "import type users = require('../../users/api'); let user: users.User;")
];

const invalid: RuleTester.InvalidTestCase[] = [
  invalidCase('feature', "import { findUser } from '../../users/api';", USERS_DB),
  invalidCase('feature', "import { findUser } from '../../users/api/index';", USERS_DB),
  invalidCase('feature', "import { findUser } from '../../users/api/index.ts';", USERS_DB),
  invalidCase('common', "import { isProUser } from '../../users/api';", PRO_USER),
  invalidCase('feature', "import { loadUser } from '../../users/api';", USERS_DB),
  invalidCase('feature', "import { findUser as find } from '../../users/api';", USERS_DB),
  invalidCase('feature', "import { importedFirst } from '../../users/api';", USERS_DB),
  invalidCase('feature', "import { countUsers } from '../../users/api';", 'src/users/data-access/count-users.ts'),
  invalidCase('feature', "import type { UserRow } from '../../users/api';", USERS_DB),
  invalidCase('feature', "import * as users from '../../users/api'; users.findUser('1');", USERS_DB),
  invalidCase('feature', "export { findUser } from '../../users/api';", USERS_DB),
  invalidCase('feature', "const users = await import('../../users/api'); users.findUser('1');", USERS_DB),
  invalidCase('feature', "let row: import('../../users/api').UserRow;", USERS_DB),
  invalidCase('feature', "import users = require('../../users/api'); users.findUser('1');", USERS_DB),
  invalidCase('feature', "import users = require('../../users/api'); const { findUser } = users;", USERS_DB),
  invalidCase('feature', "import type users = require('../../users/api'); let row: users.UserRow;", USERS_DB)
];

ruleTester.run('barrel-layers behind the API of a slice', rule, { valid, invalid });
