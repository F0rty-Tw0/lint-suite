import { writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import type { RuleTester } from 'eslint';
import { afterAll } from 'vitest';

import { rule, ruleTester } from './test/utils/rule-under-test.spec.util.ts';

const { file, dispose } = writeTempWorkspace({
  'src/orders/feature/orders.ts': '',
  'src/users/api/index.ts': "export { findUser } from '../data-access/users.db.ts';",
  'src/users/data-access/users.db.ts': "export const findUser = (): string => '';",
  'src/teams/api.ts': '',
  'src/teams/api/index.ts': '',
  'src/teams/ui/team.ts': '',
  'src/books.ts': '',
  'src/books/api/index.ts': '',
  'src/books/ui/book.ts': '',
  'src/formats/api/index.ts': '',
  'src/shell/api/index.ts': '',
  'web/src/app/orders/feature/orders.ts': '',
  'web/src/app/users/api/index.ts': '',
  'web/src/app/users/feature/users.ts': '',
  'library/src/lib/orders/feature/orders.ts': "import { Team } from '../../teams/ui/team.ts';",
  'library/src/lib/users/feature/users.ts': '',
  'library/src/lib/teams/ui/team.ts': "import { orders } from '../../orders/feature/orders.ts';"
});

afterAll(dispose);

const ORDERS = 'src/orders/feature/orders.ts';
const WEB_ORDERS = 'web/src/app/orders/feature/orders.ts';
const LIBRARY_ORDERS = 'library/src/lib/orders/feature/orders.ts';

const validCase = (path: string, code: string): RuleTester.ValidTestCase => {
  const testCase: RuleTester.ValidTestCase = { name: `accepts in ${path}: ${code}`, filename: file(path), code };

  return testCase;
};

const invalidCase = (path: string, code: string, message: string): RuleTester.InvalidTestCase => {
  const errors = [{ message }];
  const testCase: RuleTester.InvalidTestCase = { name: `reports in ${path}: ${code}`, filename: file(path), code, errors };

  return testCase;
};

const crossSliceMessage = (target: string): string => {
  return `Slice 'orders' must not import this from slice '${target}'. Export it from ${target}/api/index.ts, or move it to a folder that is no slice.`;
};

const SHELL_MESSAGE = "Slice 'orders' must not import shell/; let shell/ pass in what the slice needs.";

const MUTUAL_MESSAGE =
  "Slices 'orders' and 'teams' import each other; move what they share to a folder outside both, so that only one imports the other.";

const FORMS = [
  "import { findUser } from 'SOURCE';",
  "import type { User } from 'SOURCE';",
  "export { findUser } from 'SOURCE';",
  "export * from 'SOURCE';",
  "const users = await import('SOURCE');",
  "let user: import('SOURCE').User;",
  "import users = require('SOURCE');"
];

const allowedForms = FORMS.map((form) => validCase(ORDERS, form.replace('SOURCE', '../../users/api')));

const reportedForms = FORMS.map((form) =>
  invalidCase(ORDERS, form.replace('SOURCE', '../../users/api/find-user'), crossSliceMessage('users'))
);

const REPORTED_SOURCES = [
  '../../users',
  '../../users/index.ts',
  '../../users/api/index.js',
  '../../users/api/',
  '../../users/data-access/users.db.ts',
  '../../users/data-access/api'
];

const reportedSources = REPORTED_SOURCES.map((source) =>
  invalidCase(ORDERS, `import { findUser } from '${source}';`, crossSliceMessage('users'))
);

const valid: RuleTester.ValidTestCase[] = [
  ...allowedForms,
  validCase(ORDERS, "import { findUser } from '../../users/api/index';"),
  validCase(ORDERS, "import { findUser } from '../../users/api/index.ts';"),
  validCase(ORDERS, "import { findUser } from '../../users/../users/api';"),
  validCase(ORDERS, "import { findTeam } from '../../teams/api/index.ts';"),
  validCase(ORDERS, "import { books } from '../../books';"),
  validCase(ORDERS, "import { formatDate } from '../../formats/api/find-user';"),
  validCase(WEB_ORDERS, "import { findUser } from '../../users/api';"),
  validCase(LIBRARY_ORDERS, "import { findUser } from '../../users/api';"),
  validCase(LIBRARY_ORDERS, "import { findUser } from '../../users/feature/users.ts';")
];

const invalid: RuleTester.InvalidTestCase[] = [
  ...reportedForms,
  ...reportedSources,
  invalidCase(ORDERS, "import { findTeam } from '../../teams/api';", crossSliceMessage('teams')),
  invalidCase(ORDERS, "import { book } from '../../books/ui/book.ts';", crossSliceMessage('books')),
  invalidCase(ORDERS, "import { server } from '../../shell/api';", SHELL_MESSAGE),
  invalidCase(ORDERS, "import { server } from '../../shell/server/start.ts';", SHELL_MESSAGE),
  invalidCase(WEB_ORDERS, "import { users } from '../../users/feature/users.ts';", crossSliceMessage('users')),
  invalidCase(LIBRARY_ORDERS, "import { findTeam } from '../../teams/api';", MUTUAL_MESSAGE)
];

ruleTester.run('no-cross-slice-import/no-cross-slice-import through the API of a slice', rule, { valid, invalid });
