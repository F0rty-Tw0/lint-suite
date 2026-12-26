import {
  CALLBACK_EXPECT_RESTRICTION,
  CHAINED_OVERRIDE_RESTRICTION,
  EXISTENCE_RESTRICTION
} from '@lint-suite/rule-internals/common/vitest-restrictions.const.ts';
import { ESLint } from 'eslint';
import type { Linter } from 'eslint';
import { describe, expect, it } from 'vitest';

import { vitest } from './vitest.ts';

const RESTRICTED_SYNTAX = 'no-restricted-syntax';
const RESTRICTION_NAMES = new Map([
  [EXISTENCE_RESTRICTION.message, 'existence'],
  [CALLBACK_EXPECT_RESTRICTION.message, 'callback'],
  [CHAINED_OVERRIDE_RESTRICTION.message, 'override']
]);

const eslint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: vitest
});

const lint = async (code: string): Promise<Linter.LintMessage[]> => {
  const [result] = await eslint.lintText(code, { filePath: 'orders.spec.ts' });

  return result?.messages ?? [];
};

const reportedRestrictions = async (body: string): Promise<(string | undefined)[]> => {
  const messages = await lint(`it('works', async () => {\n${body}\n});\n`);
  const restricted = messages.filter((message) => message.ruleId === RESTRICTED_SYNTAX);

  return restricted.map((message) => RESTRICTION_NAMES.get(message.message));
};

const EXISTENCE_ONLY = [
  'expect(order).toBeTruthy();',
  'expect(order).toBeDefined();',
  'const order = load(); expect(order).toBeDefined();',
  'expect(rows).toBeTruthy(); expect(order).toBeDefined();'
];

const SHARP_CHECKS = [
  'const order = load(); expect(order.id).toBe(1); expect(order).toBeDefined();',
  'expect(order).not.toBeDefined(); expect(total).toBeDefined();',
  'await expect(load()).resolves.toBe(1); expect(order).toBeDefined();',
  'expectOrder(order); expect(order).toBeDefined();',
  'expect(order).toBeDefined(); expect(order.id).toBe(1);',
  'expect(order.id).toBeDefined();',
  'expect(isOpen).toBeTruthy();',
  'expect(hasTotal).toBeTruthy();',
  'expect(order).not.toBeDefined();',
  'expect(order).toStrictEqual(ORDER_STUB);',
  'await vi.waitFor(() => { expect(row).toBeDefined(); }); expect(row.id).toBe(1);',
  'await vi.waitFor(() => expect(row).toBeDefined()); expect(row.id).toBe(1);'
];

const GUARD_TEST = "it('finds the order', () => { expect(order).toBeDefined(); });";
const VALUE_TEST = "it('has the total', () => { expect(order?.total).toBe(5); });";

const GUARDS = [
  `${GUARD_TEST} ${VALUE_TEST}`,
  `describe('orders', () => { ${GUARD_TEST} ${VALUE_TEST} });`,
  `describe('orders', () => { it('finds it', () => expect(order).toBeDefined()); ${VALUE_TEST} });`
];

const EXISTENCE_BLOCKS = [
  `describe('orders', () => { ${GUARD_TEST} });`,
  `describe('orders', () => { ${GUARD_TEST} it('finds the total', () => { expect(total).toBeDefined(); }); });`,
  `describe('orders', () => { ${GUARD_TEST} }); describe('users', () => { ${VALUE_TEST} });`,
  `describe('orders', () => { it('is created', () => { expect(orders).toBeTruthy(); }); ${VALUE_TEST} });`
];

const UNCHECKED_CALLBACKS = [
  'orders$.subscribe((order) => { expect(order.id).toBe(1); });',
  'orders$.subscribe({ next: (order) => { expect(order.id).toBe(1); } });',
  "button.addEventListener('click', () => { expect(count).toBe(1); });",
  'orders$.subscribe((order) => { expect(order.id).toBe(1); }); expect(close).not.toHaveBeenCalled();'
];

const CHECKED_CALLBACKS = [
  'let order; orders$.subscribe((value) => { order = value; }); expect(order.id).toBe(1);',
  'expect.assertions(1); orders$.subscribe((order) => { expect(order.id).toBe(1); });',
  'expect.hasAssertions(); orders$.subscribe((order) => { expect(order.id).toBe(1); });',
  'await new Promise((resolve) => { orders$.subscribe((order) => { expect(order.id).toBe(1); resolve(); }); });',
  'orders.forEach((order) => { expect(order.id).toBe(1); });',
  'const { promise, resolve } = Promise.withResolvers(); orders$.subscribe((order) => { expect(order.id).toBe(1); resolve(); }); await promise;',
  'orders$.subscribe((order) => { expect(order.id).toBe(1); print(order); }); expect(print).toHaveBeenCalledOnce();'
];

const CHAINED_OVERRIDES = [
  'TestBed.overrideProvider(A, { useValue: a }).overrideProvider(B, { useValue: b });',
  "TestBed.configureTestingModule({}).overrideComponent(Orders, { set: { template: '' } });"
];

const SINGLE_OVERRIDES = [
  'TestBed.overrideProvider(A, { useValue: a }); TestBed.overrideProvider(B, { useValue: b });',
  'Test.createTestingModule({}).overrideProvider(A).useValue(a).overrideProvider(B).useValue(b);'
];

describe('FEATURE: restricted syntax in test files', () => {
  describe('GIVEN a test that ends on an existence check', () => {
    it.each(EXISTENCE_ONLY)('WHEN %s is linted THEN it is reported', async (body) => {
      const reported = await reportedRestrictions(body);

      expect(reported).toStrictEqual(['existence']);
    });

    it.each([
      "it('works', () => expect(order).toBeTruthy());",
      "it.each([1])('works', (id) => { expect(id).toBeDefined(); });",
      "it.each`id\n${1}`('works', ({ id }) => { expect(id).toBeDefined(); });"
    ])('WHEN %s is linted THEN it is reported', async (code) => {
      const messages = await lint(code);
      const texts = messages.map((message) => message.message);

      expect(texts).toContain(EXISTENCE_RESTRICTION.message);
    });

    it.each(GUARDS)('WHEN the block holds %s THEN it is not reported', async (block) => {
      const messages = await lint(block);
      const texts = messages.map((message) => message.message);

      expect(texts).not.toContain(EXISTENCE_RESTRICTION.message);
    });

    it.each(EXISTENCE_BLOCKS)('WHEN the block holds only %s THEN it is reported', async (block) => {
      const messages = await lint(block);
      const texts = messages.map((message) => message.message);

      expect(texts).toContain(EXISTENCE_RESTRICTION.message);
    });

    it.each(SHARP_CHECKS)('WHEN %s is linted THEN it is not reported', async (body) => {
      const reported = await reportedRestrictions(body);

      expect(reported).toStrictEqual([]);
    });
  });

  describe('GIVEN an expect inside a callback', () => {
    it.each(UNCHECKED_CALLBACKS)('WHEN %s is linted THEN it is reported', async (body) => {
      const reported = await reportedRestrictions(body);

      expect(reported).toStrictEqual(['callback']);
    });

    it.each(CHECKED_CALLBACKS)('WHEN %s is linted THEN it is not reported', async (body) => {
      const reported = await reportedRestrictions(body);

      expect(reported).toStrictEqual([]);
    });

    it.each([
      ['load().then((order) => { expect(order.id).toBe(1); });', 'vitest/valid-expect-in-promise'],
      ['load().catch((error) => { expect(error.code).toBe(1); });', 'vitest/no-conditional-expect']
    ])('WHEN %s is linted THEN %s reports it', async (body, rule) => {
      const messages = await lint(`it('works', () => {\n${body}\n});\n`);
      const ruleIds = messages.map((message) => message.ruleId);

      expect(ruleIds).toContain(rule);
    });
  });

  describe('GIVEN TestBed overrides', () => {
    it.each(CHAINED_OVERRIDES)('WHEN %s is linted THEN the chained one is reported', async (body) => {
      const reported = await reportedRestrictions(body);

      expect(reported).toStrictEqual(['override']);
    });

    it.each(SINGLE_OVERRIDES)('WHEN %s is linted THEN nothing is reported', async (body) => {
      const reported = await reportedRestrictions(body);

      expect(reported).toStrictEqual([]);
    });
  });
});
