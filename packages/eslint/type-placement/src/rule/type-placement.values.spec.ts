import assert from 'node:assert/strict';

import { RuleTester } from 'eslint';
import type { Linter } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, test } from 'vitest';

import plugin from '../index.ts';

const rule = plugin.rules?.['type-placement'];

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

const TYPE_FILE = '/p/orders/common/order.type.ts';

const RUNTIME_VALUES: string[] = [
  'const limit = 1;',
  'let count = 0;',
  'export const limit = 1;',
  'function total() {}',
  'export function total() {}',
  'class Order {}',
  'export class Order {}',
  'enum Status { Open }',
  'export default class Order {}',
  'export default { limit: 1 };'
];

const TYPE_ONLY: string[] = [
  'type Id = string;',
  'export type Id = string;',
  'export interface Order {}',
  'export default interface Order {}',
  'interface Order {} export default Order;',
  'declare const brand: unique symbol;',
  'export declare const brand: unique symbol;',
  'declare class Order {}',
  'declare function total(): number;',
  'export declare function total(id: string): number;',
  "export type { Order } from './order.type.ts';",
  "import type { Order } from './order.type.ts';"
];

const valueInTypeFileError: RuleTester.TestCaseError = { messageId: 'valueInTypeFile' };

const valid = TYPE_ONLY.map((code): RuleTester.ValidTestCase => {
  const testCase: RuleTester.ValidTestCase = { name: `accepts ${code}`, filename: TYPE_FILE, code };

  return testCase;
});

const invalid = RUNTIME_VALUES.map((code): RuleTester.InvalidTestCase => {
  const testCase: RuleTester.InvalidTestCase = {
    name: `reports ${code}`,
    filename: TYPE_FILE,
    code,
    errors: [valueInTypeFileError]
  };

  return testCase;
});

ruleTester.run('type-placement/type-placement values', rule, { valid, invalid });
