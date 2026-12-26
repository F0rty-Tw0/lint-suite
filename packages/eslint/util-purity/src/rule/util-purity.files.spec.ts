import type { RuleTester } from 'eslint';

import { rule, ruleName, ruleTester } from './test/utils/rule-under-test.spec.util.ts';

const READ_CLOCK = 'export const now = () => Date.now();';
const PURE = 'export const double = (value) => value * 2;';

const clockData = { name: 'Date.now' };
const clockError: RuleTester.TestCaseError = { messageId: 'nondeterministic', data: clockData };

const nameError = (name: string): RuleTester.TestCaseError => {
  const data = { name };
  const error: RuleTester.TestCaseError = { messageId: 'utilName', data };

  return error;
};

const validCase = (filename: string, code: string): RuleTester.ValidTestCase => {
  const testCase: RuleTester.ValidTestCase = { name: `accepts ${filename}`, filename, code };

  return testCase;
};

const invalidCase = (filename: string, code: string, ...errors: RuleTester.TestCaseError[]): RuleTester.InvalidTestCase => {
  const testCase: RuleTester.InvalidTestCase = { name: `reports ${filename}`, filename, code, errors };

  return testCase;
};

const valid: RuleTester.ValidTestCase[] = [
  validCase('/p/orders/utils/index.ts', READ_CLOCK),
  validCase('/p/orders/utils/total.spec.ts', READ_CLOCK),
  validCase('/p/orders/utils/total.stub.ts', READ_CLOCK),
  validCase('/p/orders/utils/total.mock.ts', READ_CLOCK),
  validCase('/p/orders/utils/total.stories.ts', READ_CLOCK),
  validCase('/p/orders/utils/test/read.ts', READ_CLOCK),
  validCase('/p/orders/utils/testing/read.ts', READ_CLOCK),
  validCase('/p/orders/utils/globals.d.ts', 'declare const version: string;'),
  validCase('/p/libs/utils/vite.config.ts', READ_CLOCK),
  validCase('/p/libs/utils/src/common/order.type.ts', 'export type Order = { readonly id: string };'),
  validCase('/p/orders/utils/total.e2e.ts', READ_CLOCK),
  validCase('/p/orders/utils/total.spec-d.ts', READ_CLOCK),
  validCase('/p/orders/utils/total.fixture.ts', READ_CLOCK),
  validCase('/p/orders/utils/total.harness.ts', READ_CLOCK),
  validCase('/p/orders/utils/public-api.ts', READ_CLOCK),
  validCase('/p/orders/utils/test-setup.ts', READ_CLOCK),
  validCase('/p/web/e2e/utils/login.ts', READ_CLOCK),
  validCase('/p/web-e2e/utils/login.util.ts', READ_CLOCK),
  validCase('/p/libs/utils/src/lib/thing.ts', READ_CLOCK),
  validCase('/p/orders/total.util.ts', PURE),
  validCase('/p/orders/total.utils.ts', PURE),
  validCase('/p/orders/my-utils/clock.ts', READ_CLOCK)
];

const invalid: RuleTester.InvalidTestCase[] = [
  invalidCase('/p/orders/utils/date/clock.util.ts', READ_CLOCK, clockError),
  invalidCase('/p/orders/clock.util.ts', READ_CLOCK, clockError),
  invalidCase('/p/orders/clock.utils.ts', READ_CLOCK, clockError),
  invalidCase('/p/orders/utils/clock.ts', READ_CLOCK, nameError('clock.ts'), clockError),
  invalidCase('/p/orders/utils/total.utils.ts', PURE, nameError('total.utils.ts')),
  invalidCase('/p/orders/utils/date/total.ts', PURE, nameError('total.ts'))
];

ruleTester.run(ruleName, rule, { valid, invalid });
