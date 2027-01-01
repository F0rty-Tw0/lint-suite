import assert from 'node:assert/strict';
import { join } from 'node:path';

import { ruleTesterOf } from '@lint-suite/rule-test-support/utils/rule-tester.spec.util.ts';
import { writeFiles, writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import type { RuleTester } from 'eslint';
import { afterAll } from 'vitest';

import plugin from '../index.ts';

const rule = plugin.rules?.['type-placement'];

assert.ok(rule);

const ruleTester = ruleTesterOf();
const { directory, dispose } = writeTempWorkspace({});
const TYPE_EXPORT = 'export type Order = { readonly id: string };';

/** A workspace in a folder named `parent`, which must not count as a folder of the code. */
const checkoutBelow = (parent: string): string => {
  const root = join(directory, parent, 'repo');

  writeFiles(root, { 'nx.json': '{}', 'package.json': '{}', 'libs/common/project.json': '{}', 'libs/orders/project.json': '{}' });

  return root;
};

const belowCommon = checkoutBelow('common');
const belowFixtures = checkoutBelow('fixtures');

const data = { name: 'Order' };
const typeOutsideTypeFileError: RuleTester.TestCaseError = { messageId: 'typeOutsideTypeFile', data };

const valid: RuleTester.ValidTestCase[] = [
  {
    name: 'accepts a type file in a common folder in the root of the workspace',
    filename: join(belowFixtures, 'common/order.type.ts'),
    code: TYPE_EXPORT
  },
  {
    name: 'accepts a type file in a library named common',
    filename: join(belowFixtures, 'libs/common/src/lib/order.type.ts'),
    code: TYPE_EXPORT
  },
  {
    name: 'ignores a fixtures folder of the workspace',
    filename: join(belowCommon, 'fixtures/order.ts'),
    code: TYPE_EXPORT
  }
];

const invalid: RuleTester.InvalidTestCase[] = [
  {
    name: 'reports a type file outside common in a checkout below a folder named common',
    filename: join(belowCommon, 'libs/orders/src/order.type.ts'),
    code: TYPE_EXPORT,
    errors: [typeOutsideTypeFileError]
  },
  {
    name: 'reports an exported type in a checkout below a folder named fixtures',
    filename: join(belowFixtures, 'libs/orders/src/order.ts'),
    code: TYPE_EXPORT,
    errors: [typeOutsideTypeFileError]
  }
];

afterAll(dispose);

ruleTester.run('type-placement in a checkout', rule, { valid, invalid });
