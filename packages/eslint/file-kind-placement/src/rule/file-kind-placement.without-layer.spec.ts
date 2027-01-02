import assert from 'node:assert/strict';

import { ruleTesterOf } from '@lint-suite/rule-test-support/utils/rule-tester.spec.util.ts';
import type { RuleTester } from 'eslint';

import plugin from '../index.ts';

const rule = plugin.rules?.['file-kind-placement'];

assert.ok(rule);

const ruleTester = ruleTesterOf();

const CODE = 'export const order = 1;';

const ALLOWED = ['**/src/main*.ts', '**/src/app/*.ts', '**/shell/**'];

const IN_A_LAYER = [
  'src/orders/feature/order.ts',
  'src/orders/ui/card/order-card.ts',
  'src/orders/utils/total.ts',
  'src/orders/config/orders.ts',
  'src/orders/configs/orders.ts',
  'libs/orders/data-access/src/lib/orders.ts',
  'libs/common/src/lib/dates/utils/format-date.ts',
  'libs/common/ui/src/lib/button.ts',
  'libs/common/src/lib/config/dates.ts'
];

const IN_AN_ALLOWED_PLACE = ['src/main.ts', 'apps/shop/src/main.dev.ts', 'src/app/app.routes.ts', 'src/app/shell/app.component.ts'];

const NEVER_CHECKED = [
  'src/index.ts',
  'libs/orders/src/index.ts',
  'vite.config.ts',
  'scripts/build.ts',
  'src/orders/order.spec.ts',
  'src/orders/order.stub.ts',
  'src/orders/order.mock.ts',
  'src/orders/order.stories.ts',
  'src/orders/test/order.ts',
  'src/orders/order.d.ts',
  'src/test-setup.ts',
  'src/setup-tests.ts',
  'src/vitest.setup.ts',
  'src/testing.ts',
  'libs/orders-testing/src/lib/orders.ts'
];

const REPORTED = [
  'src/orders/order.ts',
  'src/dev/seed/list-drafts.ts',
  'src/orders/index.ts',
  'src/app/orders/order.ts',
  'libs/common/src/lib/dates/format-date.ts',
  'src/orders/order.guard.ts',
  'libs/config/src/lib/flags.ts',
  'apps/config/src/start.ts',
  'libs/ui/common/src/lib/dates.ts'
];

const withPlaces = (filename: string, filesWithoutLayer: string[] = ALLOWED): RuleTester.ValidTestCase => {
  const options = [{ filesWithoutLayer }];
  const testCase: RuleTester.ValidTestCase = { code: CODE, filename, options };

  return testCase;
};

const withoutOption = (filename: string): RuleTester.ValidTestCase => {
  const testCase: RuleTester.ValidTestCase = { code: CODE, filename };

  return testCase;
};

const reported = (testCase: RuleTester.ValidTestCase): RuleTester.InvalidTestCase => {
  const error: RuleTester.TestCaseError = { messageId: 'noLayer', line: 1, column: 1 };
  const invalidCase: RuleTester.InvalidTestCase = { ...testCase, errors: [error] };

  return invalidCase;
};

const acceptedFiles = [...IN_A_LAYER, ...IN_AN_ALLOWED_PLACE, ...NEVER_CHECKED];
const accepted = acceptedFiles.map((filename) => withPlaces(filename));
const turnedOff = REPORTED.map(withoutOption);
const valid = [...accepted, ...turnedOff];

const outside = REPORTED.map((filename) => reported(withPlaces(filename)));
const emptyList = reported(withPlaces('src/main.ts', []));
const invalid = [...outside, emptyList];

ruleTester.run('file-kind-placement/file-kind-placement filesWithoutLayer', rule, { valid, invalid });
