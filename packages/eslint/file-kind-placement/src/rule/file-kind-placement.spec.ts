import assert from 'node:assert/strict';
import { join } from 'node:path';

import { RuleTester } from 'eslint';
import type { Linter } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, test } from 'vitest';

import plugin from '../index.ts';

const rule = plugin.rules?.['file-kind-placement'];

assert.ok(rule);

RuleTester.describe = describe;
RuleTester.it = test;
RuleTester.itOnly = test.only;

const languageOptions: Linter.LanguageOptions = {
  ecmaVersion: 'latest',
  parser: tseslint.parser,
  sourceType: 'module'
};

const ruleTester = new RuleTester({ languageOptions });

const CODE = 'export const order = 1;';

const PLACED = [
  'src/orders/feature/order.guard.ts',
  'src/orders/feature/order.handler.ts',
  'src/orders/feature/order.component.ts',
  'src/orders/ui/order.component.ts',
  'src/orders/ui/order.directive.ts',
  'src/orders/data-access/order.api.ts',
  'src/orders/data-access/order.db.ts',
  'src/orders/data-access/order.state.ts',
  'src/orders/data-access/order.action.ts',
  'src/orders/data-access/order.actions.ts',
  'src/orders/domain-logic/order.state.service.ts',
  'src/orders/domain-logic/order.interceptor.ts',
  'src/orders/domain-logic/order.redirect.ts',
  'src/orders/common/order.exception.ts',
  'src/orders/common/order.state.type.ts',
  'src/orders/utils/order.util.ts',
  'src/orders/feature/list/order.guard.ts',
  'src/orders/feature/utils/order.util.ts'
];

const WITHOUT_LAYER = [
  'libs/common/src/lib/button.component.ts',
  'libs/common/src/lib/date.util.ts',
  'libs/orders/data-access/src/lib/orders.guard.ts',
  'src/app.component.ts',
  'src/orders/order.guard.ts',
  'src/features/order.util.ts',
  'order.util.ts'
];

const TEST_FILES = [
  'src/orders/data-access/order.guard.spec.ts',
  'src/orders/data-access/order.guard.test.ts',
  'src/orders/data-access/test/order.util.ts',
  'src/orders/data-access/tests/order.util.ts',
  'src/orders/data-access/__tests__/order.util.ts',
  'src/orders/data-access/fixtures/order.util.ts',
  'e2e/data-access/order.util.ts',
  'src/orders/data-access/order.spec.util.ts'
];

const OTHER_KINDS = [
  'src/orders/data-access/order.service.ts',
  'src/orders/data-access/order.const.ts',
  'src/orders/data-access/order.type.ts',
  'src/orders/data-access/order.guard.type.ts',
  'src/orders/data-access/order.guard.stories.ts',
  'src/orders/data-access/order.util.d.ts',
  'src/orders/data-access/guard.ts',
  'src/orders/data-access/util.component-list.ts',
  'src/orders/domain-logic/order-loader.ts',
  'src/orders/data-access/index.ts',
  'src/orders/data-access/constructor.toString.ts'
];

const withFile = (filename: string): RuleTester.ValidTestCase => {
  const testCase: RuleTester.ValidTestCase = { code: CODE, filename };

  return testCase;
};

const withKinds = (kinds: Record<string, string[]>, filename: string): RuleTester.ValidTestCase => {
  const options = [{ kinds }];
  const testCase: RuleTester.ValidTestCase = { code: CODE, filename, options };

  return testCase;
};

const reported = (filename: string, kind: string, expected: string, actual: string): RuleTester.InvalidTestCase => {
  const data = { kind, expected, actual };
  const error: RuleTester.TestCaseError = { messageId: 'misplacedFileKind', data, line: 1, column: 1 };
  const testCase: RuleTester.InvalidTestCase = { code: CODE, filename, errors: [error] };

  return testCase;
};

const absolutePath = join(process.cwd(), 'src/orders/feature/order.guard.ts');
const placedFiles = [...PLACED, ...WITHOUT_LAYER, ...TEST_FILES, ...OTHER_KINDS, absolutePath];
const placed = placedFiles.map(withFile);

const valid: (RuleTester.ValidTestCase | string)[] = [
  ...placed,
  CODE,
  withKinds({ guard: ['domain-logic'] }, 'src/orders/domain-logic/order.guard.ts'),
  withKinds({ guard: [] }, 'src/orders/data-access/order.guard.ts'),
  withKinds({ mapper: ['utils'] }, 'src/orders/utils/order.mapper.ts')
];

const defaultInvalid = [
  reported('src/orders/data-access/order.guard.ts', 'guard', "'feature/'", 'data-access'),
  reported('src/orders/domain-logic/order.handler.ts', 'handler', "'feature/'", 'domain-logic'),
  reported('src/orders/domain-logic/order.component.ts', 'component', "'feature/' or 'ui/'", 'domain-logic'),
  reported('src/orders/utils/order.directive.ts', 'directive', "'feature/' or 'ui/'", 'utils'),
  reported('src/orders/feature/order.api.ts', 'api', "'data-access/'", 'feature'),
  reported('src/orders/feature/order.db.ts', 'db', "'data-access/'", 'feature'),
  reported('src/orders/feature/order.client.ts', 'client', "'data-access/'", 'feature'),
  reported('src/orders/feature/order.cache.ts', 'cache', "'data-access/'", 'feature'),
  reported('src/orders/feature/order.store.ts', 'store', "'data-access/'", 'feature'),
  reported('src/orders/feature/order.engine.ts', 'engine', "'data-access/'", 'feature'),
  reported('src/orders/feature/order.state.ts', 'state', "'data-access/'", 'feature'),
  reported('src/orders/feature/order.action.ts', 'action', "'data-access/'", 'feature'),
  reported('src/orders/feature/order.actions.ts', 'actions', "'data-access/'", 'feature'),
  reported('src/orders/data-access/order.state.service.ts', 'state.service', "'domain-logic/'", 'data-access'),
  reported('src/orders/feature/order.interceptor.ts', 'interceptor', "'domain-logic/'", 'feature'),
  reported('src/orders/feature/order.redirect.ts', 'redirect', "'domain-logic/'", 'feature'),
  reported('src/orders/data-access/order.state.type.ts', 'state.type', "'common/'", 'data-access'),
  reported('src/orders/data-access/order.exception.ts', 'exception', "'common/'", 'data-access'),
  reported('src/orders/feature/order.util.ts', 'util', "'utils/'", 'feature'),
  reported('src/orders/feature/order.util.tsx', 'util', "'utils/'", 'feature'),
  reported('src/orders/feature/open.order.util.ts', 'util', "'utils/'", 'feature'),
  reported('libs/common/src/lib/ui/order.guard.ts', 'guard', "'feature/'", 'ui'),
  reported('src/feature/orders/common/order.guard.ts', 'guard', "'feature/'", 'common')
];

const movedGuard = withKinds({ guard: ['domain-logic'] }, 'src/orders/feature/order.guard.ts');
const addedMapper = withKinds({ mapper: ['utils'] }, 'src/orders/feature/order.mapper.ts');
const keptDefault = withKinds({ mapper: ['utils'] }, 'src/orders/feature/order.util.ts');
const movedGuardReport = reported('src/orders/feature/order.guard.ts', 'guard', "'domain-logic/'", 'feature');
const addedMapperReport = reported('src/orders/feature/order.mapper.ts', 'mapper', "'utils/'", 'feature');
const keptDefaultReport = reported('src/orders/feature/order.util.ts', 'util', "'utils/'", 'feature');

const optionInvalid: RuleTester.InvalidTestCase[] = [
  { ...movedGuard, ...movedGuardReport },
  { ...addedMapper, ...addedMapperReport },
  { ...keptDefault, ...keptDefaultReport }
];

const invalid = [...defaultInvalid, ...optionInvalid];

ruleTester.run('file-kind-placement/file-kind-placement', rule, { valid, invalid });
