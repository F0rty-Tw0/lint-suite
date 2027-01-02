import { writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import type { RuleTester } from 'eslint';
import { afterAll } from 'vitest';

import { rule, ruleTester } from './test/utils/rule-under-test.spec.util.ts';

const API = 'export {};';

/** Each folder below the root is an app of its own. */
const { file, dispose } = writeTempWorkspace({
  'two/src/orders/feature/orders.ts': "import { findUser } from '../../users/api';",
  'two/src/orders/api/index.ts': API,
  'two/src/users/feature/users.ts': "import { findOrder } from '../../orders/api/index.ts';",
  'two/src/users/api/index.ts': API,
  'three/src/orders/feature/orders.ts': "import { findUser } from '../../users/api';",
  'three/src/users/feature/users.ts': "import { findTeam } from '../../teams/api';",
  'three/src/teams/feature/teams.ts': "import { findOrder } from '../../orders/api';",
  'types/src/orders/feature/orders.ts': "import type { User } from '../../users/api';",
  'types/src/users/feature/users.ts': "import type { Order } from '../../orders/api';",
  'tests/src/orders/feature/orders.ts': "import { findUser } from '../../users/api';",
  'tests/src/users/feature/users.ts': API,
  'tests/src/users/feature/users.spec.ts': "import { findOrder } from '../../orders/api';",
  'third/src/orders/feature/orders.ts': "import { findTeam } from '../../teams/api';",
  'third/src/users/feature/users.ts': "import { findTeam } from '../../teams/api';",
  'third/src/teams/feature/teams.ts': API,
  'file/src/orders.ts': API,
  'file/src/orders/feature/orders.ts': "import { findUser } from '../../users/api';",
  'file/src/users/feature/users.ts': "import { orders } from '../../orders';",
  'inner/src/orders/feature/orders.ts': "import { findUser } from '../../users/api';",
  'inner/src/users/feature/users.ts': "import { findUser } from '../../users/api';",
  'folder/src/orders/feature/orders.ts': "import { findUser } from '../../users/api';",
  'folder/src/users/feature/users.ts': "import { formatDate } from '../../formats/date.ts';",
  'folder/src/formats/date.ts': "import { findOrder } from '../orders/api';",
  'inside/src/orders/feature/orders.ts': "import { findUser } from '../../users/api';",
  'inside/src/users/feature/users.ts': "import { order } from '../../orders/feature/orders.ts';",
  'app/src/app/orders/feature/orders.ts': "import { findUser } from '../../users/api';",
  'app/src/app/users/feature/users.ts': "import { findOrder } from '../../orders/api';"
});

afterAll(dispose);

const circleMessage = (circle: string): string => {
  return `These slices import each other: ${circle}. Move what they share to a folder that is no slice.`;
};

const validCase = (path: string, code: string): RuleTester.ValidTestCase => {
  const testCase: RuleTester.ValidTestCase = { name: `accepts in ${path}: ${code}`, filename: file(path), code };

  return testCase;
};

const invalidCase = (path: string, code: string, circle: string): RuleTester.InvalidTestCase => {
  const errors = [{ message: circleMessage(circle) }];
  const testCase: RuleTester.InvalidTestCase = { name: `reports in ${path}: ${code}`, filename: file(path), code, errors };

  return testCase;
};

const FIND_USER = "import { findUser } from '../../users/api';";
const FIND_ORDER = "import { findOrder } from '../../orders/api';";

const valid: RuleTester.ValidTestCase[] = [
  validCase('tests/src/orders/feature/orders.ts', FIND_USER),
  validCase('tests/src/users/feature/users.spec.ts', FIND_ORDER),
  validCase('third/src/orders/feature/orders.ts', "import { findTeam } from '../../teams/api';"),
  validCase('third/src/users/feature/users.ts', "import { findTeam } from '../../teams/api';"),
  validCase('file/src/orders/feature/orders.ts', FIND_USER),
  validCase('file/src/users/feature/users.ts', "import { orders } from '../../orders';"),
  validCase('inner/src/orders/feature/orders.ts', FIND_USER),
  validCase('folder/src/orders/feature/orders.ts', FIND_USER)
];

const insideError: RuleTester.TestCaseError = { messageId: 'crossSliceImport' };

const invalid: RuleTester.InvalidTestCase[] = [
  invalidCase('two/src/orders/feature/orders.ts', FIND_USER, 'orders -> users -> orders'),
  invalidCase('two/src/users/feature/users.ts', FIND_ORDER, 'users -> orders -> users'),
  invalidCase('two/src/orders/feature/orders.ts', "const users = await import('../../users/api');", 'orders -> users -> orders'),
  invalidCase('three/src/orders/feature/orders.ts', FIND_USER, 'orders -> users -> teams -> orders'),
  invalidCase('three/src/users/feature/users.ts', "import { findTeam } from '../../teams/api';", 'users -> teams -> orders -> users'),
  invalidCase('three/src/teams/feature/teams.ts', FIND_ORDER, 'teams -> orders -> users -> teams'),
  invalidCase('types/src/orders/feature/orders.ts', "import type { User } from '../../users/api';", 'orders -> users -> orders'),
  invalidCase('inside/src/orders/feature/orders.ts', FIND_USER, 'orders -> users -> orders'),
  invalidCase('two/src/users/api/index.ts', "export { findOrder } from '../../orders/api';", 'users -> orders -> users'),
  invalidCase('app/src/app/orders/feature/orders.ts', FIND_USER, 'orders -> users -> orders'),
  {
    name: 'reports an import past the API once, although it closes a circle',
    filename: file('inside/src/users/feature/users.ts'),
    code: "import { order } from '../../orders/feature/orders.ts';",
    errors: [insideError]
  }
];

ruleTester.run('no-cross-slice-import/no-cross-slice-import with circles', rule, { valid, invalid });
