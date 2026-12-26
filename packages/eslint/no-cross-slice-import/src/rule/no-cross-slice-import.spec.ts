import type { RuleTester } from 'eslint';

import { fixtureFile, rule, ruleTester } from './test/utils/rule-under-test.spec.util.ts';

const ORDERS_ROUTES = fixtureFile('server/src/orders/feature/orders.routes.ts');
const ORDER_CARD = fixtureFile('web/src/app/orders/ui/order-card.ts');

const crossSliceError = (source: string, target: string): RuleTester.TestCaseError => {
  const data = { source, target };
  const error: RuleTester.TestCaseError = { messageId: 'crossSliceImport', data };

  return error;
};

const shellData = { source: 'orders', target: 'shell' };
const shellError: RuleTester.TestCaseError = { messageId: 'shellImport', data: shellData };

const TEST_FILES = [
  'orders/tests/orders.ts',
  'orders/testing/orders.ts',
  'orders/e2e/orders.ts',
  'orders/__tests__/orders.ts',
  'orders/__mocks__/orders.ts',
  'orders/feature/orders.test.ts',
  'orders/feature/orders.e2e.ts',
  'orders/feature/orders.e2e-spec.ts',
  'orders/feature/orders.story.ts',
  'orders/feature/orders.stub.ts',
  'orders/feature/orders.mock.ts',
  'orders/feature/orders.spec.util.ts'
];

const testFileCase = (path: string): RuleTester.ValidTestCase => {
  const filename = fixtureFile(`server/src/${path}`);
  const code = "import { usersDb } from '../../users/index.ts';";
  const testCase: RuleTester.ValidTestCase = { name: `accepts a slice import in ${path}`, filename, code };

  return testCase;
};

const testFileCases = TEST_FILES.map(testFileCase);

const valid: RuleTester.ValidTestCase[] = [
  ...testFileCases,
  {
    name: 'accepts an import inside the same slice',
    filename: ORDERS_ROUTES,
    code: "import { ORDER_LIMIT } from '../common/order.const.ts';"
  },
  {
    name: 'accepts the own barrel of a slice',
    filename: ORDERS_ROUTES,
    code: "import { ordersRoutes } from '../index.ts';"
  },
  {
    name: 'accepts a package import',
    filename: ORDERS_ROUTES,
    code: "import { users } from 'users';"
  },
  {
    name: 'accepts a path alias, which the rule does not resolve',
    filename: ORDERS_ROUTES,
    code: "import { usersDb } from '@app/users';"
  },
  {
    name: 'accepts a folder without layer folders',
    filename: ORDERS_ROUTES,
    code: "import { DATE_FORMAT } from '../../formats/date.ts';"
  },
  {
    name: 'accepts the configs folder',
    filename: ORDERS_ROUTES,
    code: "import { PORT } from '../../configs/server.config.ts';"
  },
  {
    name: 'accepts a file outside the source folder',
    filename: ORDERS_ROUTES,
    code: "import manifest from '../../../package.json' with { type: 'json' };"
  },
  {
    name: 'accepts a file that has the name of a slice, because it wins over the folder',
    filename: ORDERS_ROUTES,
    code: "import { books } from '../../books';"
  },
  {
    name: 'accepts a slice import in shell',
    filename: fixtureFile('server/src/shell/server.ts'),
    code: "import { ordersRoutes } from '../orders/index.ts';"
  },
  {
    name: 'accepts a slice import in a folder without layer folders',
    filename: fixtureFile('server/src/formats/date.ts'),
    code: "import { usersDb } from '../users/index.ts';"
  },
  {
    name: 'accepts a slice import in the e2e folder although it holds a layer folder',
    filename: fixtureFile('server/src/e2e/ui/page.ts'),
    code: "import { usersDb } from '../../users/index.ts';"
  },
  {
    name: 'accepts a slice import in the tests folder although it holds a layer folder',
    filename: fixtureFile('server/src/tests/ui/page.ts'),
    code: "import { usersDb } from '../../users/index.ts';"
  },
  {
    name: 'accepts a slice import in a file next to the slices',
    filename: fixtureFile('server/src/main.ts'),
    code: "import { usersDb } from './users/index.ts';"
  },
  {
    name: 'accepts a slice import in a file next to the slices of an app folder',
    filename: fixtureFile('web/src/app/app.routes.ts'),
    code: "import { userName } from './users/domain-logic/user-name.ts';"
  },
  {
    name: 'accepts a slice import in a spec',
    filename: fixtureFile('server/src/orders/feature/orders.routes.spec.ts'),
    code: "import { usersDb } from '../../users/index.ts';"
  },
  {
    name: 'accepts a slice import below a test folder',
    filename: fixtureFile('server/src/orders/test/mocks/orders.mock.ts'),
    code: "import { usersDb } from '../../../users/index.ts';"
  },
  {
    name: 'accepts a slice import in a story',
    filename: fixtureFile('web/src/app/orders/ui/order-card.stories.ts'),
    code: "import { userName } from '../../users/domain-logic/user-name.ts';"
  },
  {
    name: 'accepts the shared folder although it holds a layer folder',
    filename: ORDER_CARD,
    code: "import { button } from '../../shared/ui/button.ts';"
  },
  {
    name: 'accepts the core folder although it holds a layer folder',
    filename: ORDER_CARD,
    code: "import { session } from '../../core/data-access/session.ts';"
  },
  {
    name: 'does not take the layer folders of one app for slices',
    filename: fixtureFile('layers/src/feature/ui/order-list.ts'),
    code: "import { pager } from '../../ui/feature/pager.ts';"
  },
  {
    name: 'does not take an app folder with its own layers for a slice',
    filename: fixtureFile('layers/src/app/app.config.ts'),
    code: "import { locale } from '../i18n/data-access/locale.ts';"
  },
  {
    name: 'accepts a shell import when there is only one slice',
    filename: fixtureFile('single/src/orders/feature/orders.routes.ts'),
    code: "import { server } from '../../shell/server.ts';"
  },
  {
    name: 'ignores a file outside every source folder',
    filename: '/orders/feature/orders.routes.ts',
    code: "import { usersDb } from '../../users/index.ts';"
  },
  {
    name: 'ignores a source folder that is not on the disk',
    filename: '/missing/src/orders/feature/orders.routes.ts',
    code: "import { usersDb } from '../../users/index.ts';"
  },
  {
    name: 'ignores a computed import',
    filename: ORDERS_ROUTES,
    code: "const name = '../../users/index.ts'; await import(name);"
  },
  {
    name: 'ignores a template with a value in it',
    filename: ORDERS_ROUTES,
    code: "const name = 'users'; await import(`../../${name}/index.ts`);"
  },
  {
    name: 'ignores an alias of a namespace',
    filename: ORDERS_ROUTES,
    code: 'import users = Users.Db;'
  },
  {
    name: 'ignores an export without a source',
    filename: ORDERS_ROUTES,
    code: 'export const limit = 1;'
  }
];

const invalid: RuleTester.InvalidTestCase[] = [
  {
    name: 'reports a file of another slice',
    filename: ORDERS_ROUTES,
    code: "import { usersDb } from '../../users/data-access/users.db.ts';",
    errors: [crossSliceError('orders', 'users')]
  },
  {
    name: 'reports the barrel of another slice',
    filename: ORDERS_ROUTES,
    code: "import { usersDb } from '../../users';",
    errors: [crossSliceError('orders', 'users')]
  },
  {
    name: 'reports a type import',
    filename: ORDERS_ROUTES,
    code: "import type { User } from '../../users/common/user.type.ts';",
    errors: [crossSliceError('orders', 'users')]
  },
  {
    name: 'reports an import in the barrel of a slice',
    filename: fixtureFile('server/src/orders/index.ts'),
    code: "import { usersDb } from '../users/index.ts';",
    errors: [crossSliceError('orders', 'users')]
  },
  {
    name: 'reports a named export from another slice',
    filename: ORDERS_ROUTES,
    code: "export { usersDb } from '../../users/index.ts';",
    errors: [crossSliceError('orders', 'users')]
  },
  {
    name: 'reports a star export from another slice',
    filename: ORDERS_ROUTES,
    code: "export * from '../../users/index.ts';",
    errors: [crossSliceError('orders', 'users')]
  },
  {
    name: 'reports a lazy import',
    filename: ORDERS_ROUTES,
    code: "const users = await import('../../users/index.ts');",
    errors: [crossSliceError('orders', 'users')]
  },
  {
    name: 'reports a lazy import with a plain template',
    filename: ORDERS_ROUTES,
    code: 'const users = await import(`../../users/index.ts`);',
    errors: [crossSliceError('orders', 'users')]
  },
  {
    name: 'reports an import type',
    filename: ORDERS_ROUTES,
    code: "type User = import('../../users/common/user.type.ts').User;",
    errors: [crossSliceError('orders', 'users')]
  },
  {
    name: 'reports an import assignment',
    filename: ORDERS_ROUTES,
    code: "import users = require('../../users/index.ts');",
    errors: [crossSliceError('orders', 'users')]
  },
  {
    name: 'reports a file below a slice that shares its name with a file',
    filename: ORDERS_ROUTES,
    code: "import { book } from '../../books/ui/book.ts';",
    errors: [crossSliceError('orders', 'books')]
  },
  {
    name: 'reports a slice below src/app',
    filename: ORDER_CARD,
    code: "import { userName } from '../../users/domain-logic/user-name.ts';",
    errors: [crossSliceError('orders', 'users')]
  },
  {
    name: 'reports a shell import in a slice',
    filename: ORDERS_ROUTES,
    code: "import { server } from '../../shell/server.ts';",
    errors: [shellError]
  }
];

ruleTester.run('no-cross-slice-import/no-cross-slice-import', rule, { valid, invalid });
