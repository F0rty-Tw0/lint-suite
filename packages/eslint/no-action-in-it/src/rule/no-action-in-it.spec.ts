import assert from 'node:assert/strict';

import { RuleTester } from 'eslint';
import type { Linter } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, test } from 'vitest';

import plugin from '../index.ts';

const rule = plugin.rules?.['no-action-in-it'];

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

const inTest = (statement: string): string => `it('saves', async () => { ${statement} });`;

const ASSERTIONS = [
  'expect(total).toBe(1);',
  'expect(total).not.toBe(1);',
  'expect(await load()).toBe(1);',
  'expect.soft(total).toBe(1);',
  'expect.assertions(1);',
  'expect(order).to.be.ok;',
  'await expect(promise).resolves.toBe(1);',
  'await expect(save()).rejects.toThrow();',
  'await expect.poll(() => total).toBe(1);',
  'await expect.element(button).toBeVisible();',
  'void expect(promise).resolves.toBe(1);',
  'assert(order);',
  'assert.equal(total, 1);',
  'assertType<string>(name);',
  'expectTypeOf(name).toEqualTypeOf<string>();',
  'expectOrder(order);',
  'assert_equal(total, 1);',
  'page.assertVisible();',
  'this.expectOrder(order);',
  '(expect(total) as Matchers).toBe(1);',
  'expect(total)!.toBe(1);',
  'hasTotal && expect(total).toBe(1);',
  'hasTotal ? expect(total).toBe(1) : expect(total).toBeUndefined();',
  'http.expectOne(url);',
  'orders.forEach((order) => { expect(order.id).toBe(1); });',
  'orders.forEach((order) => expect(order.id).toBe(1));',
  'await vi.waitFor(() => { expect(total).toBe(1); });',
  'await vi.waitFor(async () => { await expect(load()).resolves.toBe(1); });',
  'await Promise.all([expect(a).resolves.toBe(1), expect(b).resolves.toBe(2)]);',
  'await Promise.all(orders.map((order) => expect(order).resolves.toBe(1)));',
  't.expect(total).toBe(1);',
  'await ctx.expect(promise).resolves.toBe(1);',
  'chai.expect(total).to.equal(1);',
  'node.assert.equal(total, 1);',
  'onTestFinished(() => { close(); });',
  'onTestFailed(() => { print(order); });'
];

const NOT_ACTIONS = [
  'const total = sum(orders);',
  'const first = orders[0];',
  'const promise = save();',
  'const read = async () => { await save(); };',
  'const reads = orders.map(async (order) => await save(order));',
  'const error = await expect(save()).rejects.toThrow();',
  'let total;',
  "'use strict';",
  'total;',
  'function read() { save(); }',
  'for (const order of orders) { save(order); }',
  ''
];

const NOT_TESTS = [
  "it('saves');",
  "it.todo('saves');",
  "it('saves', () => save());",
  "it('saves', () => expect(save()).toBe(1));",
  "it('saves', runTest);",
  "it('saves', withOrders(() => { save(); }));",
  "describe('orders', () => { save(); });",
  "test.describe('orders', () => { save(); });",
  'test.beforeEach(async () => { await save(); });',
  'beforeEach(async () => { await save(); });',
  "test.step('saves', async () => { await save(); });",
  "submit('orders', () => { save(); });",
  "form.it('saves', () => { save(); });",
  "it[kind]('saves', () => { save(); });",
  'it(() => { save(); });',
  'const test = it.extend({ order: async ({}, use) => { await use(1); } });',
  "it.skipIf(() => { save(); })('saves', () => { expect(1).toBe(1); });"
];

const FROM_CONTEXT = [
  "it('saves', (context) => { context.skip(); });",
  "it('saves', ({ skip }) => { skip(isSlow); });",
  "it('saves', async ({ annotate }) => { await annotate('note'); });",
  "it('saves', ({ expect }) => { expect(1).toBe(1); });",
  "it('saves', (context) => { context.expect(1).toBe(1); });",
  "it('saves', ({ expect: check }) => { check(1).toBe(1); });",
  "it('saves', ({ skip: leave }) => { leave(isSlow); });",
  "it('saves', ({ annotate: note = print }) => { note('slow'); });",
  "it('saves', ({ onTestFinished }) => { onTestFinished(() => { close(); }); });",
  "it('saves', (context) => { context.onTestFailed(() => { print(order); }); });"
];

const withOptions = (statement: string, options: object): RuleTester.ValidTestCase => {
  const code = inTest(statement);
  const testCase: RuleTester.ValidTestCase = { code, options: [options] };

  return testCase;
};

const assertions = ASSERTIONS.map(inTest);
const notActions = NOT_ACTIONS.map(inTest);

const valid: (RuleTester.ValidTestCase | string)[] = [
  ...assertions,
  ...notActions,
  ...NOT_TESTS,
  ...FROM_CONTEXT,
  withOptions('const text = await response.text();', { allowAwaitedValues: true }),
  withOptions('http.verify();', { assertionPatterns: ['^expect$', '^verify$'] }),
  withOptions('mustEqual(total, 1);', { assertionPatterns: ['^mustEqual$'] })
];

const ACTIONS = [
  'save();',
  'await save();',
  'service.save(order);',
  'await service.save(order);',
  'void save();',
  'service?.save();',
  'vi.useFakeTimers();',
  'vi.spyOn(service, "save").mockReturnValue(1);',
  'await vi.advanceTimersByTimeAsync(10);',
  'await vi.waitFor(() => isReady);',
  'vi.waitFor(save);',
  'await promise;',
  'button.click();',
  'await Promise.all([save(), expect(a).resolves.toBe(1)].map(run));',
  'await Promise.all([save(), load()]);',
  'order = create();',
  'order.name = "a";',
  'count++;',
  'delete order.name;',
  'new Order();',
  'await import("./order.ts");',
  'http.expectOne(url).flush(order);',
  'save(expect.anything());',
  'isReady && save();',
  'save() && expect(total).toBe(1);',
  'isReady ? save() : load();',
  'save(), expect(total).toBe(1);',
  '(save() as Order);',
  'fixture.detectChanges();',
  'expected.push(1);',
  'assertion.run();',
  'sql`delete from orders`;',
  'orders.forEach((order) => { save(order); });',
  'service.skip();',
  'http.expectOne(url).request.abort();',
  'service.onTestFinished();'
];

const AWAITED = [
  'const order = await save();',
  'const { id } = await save();',
  'const id = (await save()).id;',
  'const id = (await save())!.id as string;',
  'let order = await save();',
  'const order = await promise;',
  'const total = 1, order = await save();'
];

const reportedAction = (code: string): RuleTester.InvalidTestCase => {
  const error: RuleTester.TestCaseError = { messageId: 'actionInTest' };
  const testCase: RuleTester.InvalidTestCase = { code, errors: [error] };

  return testCase;
};

const reportedAwait = (statement: string): RuleTester.InvalidTestCase => {
  const code = inTest(statement);
  const error: RuleTester.TestCaseError = { messageId: 'awaitedValueInTest' };
  const testCase: RuleTester.InvalidTestCase = { code, errors: [error] };

  return testCase;
};

const reportedWithOptions = (statement: string, options: object): RuleTester.InvalidTestCase => {
  const code = inTest(statement);
  const testCase = reportedAction(code);

  return Object.assign(testCase, { options: [options] });
};

const TESTS_WITH_ACTION = [
  "it('saves', () => { save(); });",
  "it('saves', function () { save(); });",
  "test('saves', () => { save(); });",
  'it(`saves ${name}`, () => { save(); });',
  'it(saveOrder, () => { save(); });',
  "it('saves', { timeout: 10 }, () => { save(); });",
  "it('saves', () => { save(); }, 1000);",
  "it.only('saves', () => { save(); });",
  "it.concurrent.skip('saves', () => { save(); });",
  "it.each([1, 2])('saves %i', (id) => { save(id); });",
  "it.for([1, 2])('saves %i', (id) => { save(id); });",
  "test.only.each([1, 2])('saves %i', (id) => { save(id); });",
  "it.each`id\n${1}`('saves $id', ({ id }) => { save(id); });",
  "it.runIf(isLinux)('saves', () => { save(); });",
  "it('saves', ({ order: skip }) => { skip(); });",
  "it('saves', ({ store: expect }) => { expect.save(); });",
  "describe('orders', () => { it('saves', () => { save(); }); });"
];

const twoErrors: RuleTester.TestCaseError[] = [
  { messageId: 'awaitedValueInTest', line: 2, column: 9 },
  { messageId: 'actionInTest', line: 3, column: 3 }
];

const twoProblems: RuleTester.InvalidTestCase = {
  code: "it('saves', async () => {\n  const order = await save();\n  service.close();\n  expect(order).toBe(1);\n});",
  errors: twoErrors
};

const testsOfActions = ACTIONS.map(inTest);
const testsWithAction = [...testsOfActions, ...TESTS_WITH_ACTION];
const actions = testsWithAction.map(reportedAction);
const awaited = AWAITED.map(reportedAwait);

const invalid: RuleTester.InvalidTestCase[] = [
  ...actions,
  ...awaited,
  twoProblems,
  reportedWithOptions('await save();', { allowAwaitedValues: true }),
  reportedWithOptions('assert(total);', { assertionPatterns: ['^expect$'] })
];

ruleTester.run('no-action-in-it/no-action-in-it', rule, { valid, invalid });
