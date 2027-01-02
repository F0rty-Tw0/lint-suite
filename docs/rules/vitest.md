# Vitest

<!-- Generated file. Edit the examples in shared/rule-docs/src/examples, then run: pnpm exec nx run rule-docs:generate -->

This preset checks Vitest tests: `*.spec.ts`, `*.spec.js`, `*.test.ts` and `*.test.js`. One rule checks the `.ts` files below `src/`.

- [Rules added by lint-suite](#rules-added-by-lint-suite)
- [From @vitest/eslint-plugin `recommended`](#from-vitesteslint-plugin-recommended)

## Rules added by lint-suite

### `local/no-weak-optional-expect`

Do not use `?.` in `expect()` when the check also passes on a missing value. Check the value with `assert()` first.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
it('saves without an error', () => {
  const result = saveOrder(1);

  expect(result?.error).toBeUndefined();
});
```

**Right**

```ts
it('saves without an error', () => {
  const result = saveOrder(1);

  assert(result, 'saveOrder() returned nothing');

  expect(result.error).toBeUndefined();
});
```

`expect(result?.error).toBe('timeout')` is fine, because it fails when `result` is missing.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-weak-optional-expect#readme)

### `local/spec-beside-module`

Put a spec beside each file with a class or a function in `domain-logic/` and `utils/`. Elsewhere below `src/`, only a file that also decides something needs one, such as with an `if`, a loop or `??`.

**Error**

Only in `src/**/*.ts`

**Wrong**

`src/domain-logic/order-total.ts`

```ts
export const orderTotal = (price: number, amount: number): number => price * amount;
```

**Right**

`src/domain-logic/order-total.ts`

```ts
export const orderTotal = (price: number, amount: number): number => price * amount;
```

`src/domain-logic/order-total.spec.ts`

```ts
import { expect, it } from 'vitest';

import { orderTotal } from './order-total';

it('multiplies the price by the amount', () => {
  expect(orderTotal(20, 2)).toBe(40);
});
```

A spec for one part counts too, such as `order-total.discount.spec.ts`. Files such as `*.type.ts`, `*.const.ts`, `*.routes.ts`, `index.ts` and `main.ts` need no spec. List a file that a spec in another folder covers under `ignore`.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/spec-beside-module#readme)

### `no-restricted-syntax`

**Error**

Only in `*.spec.ts`

**Options**

```json
[
  {
    "selector": "TSEnumDeclaration[declare!=true]",
    "message": "enum is not erasable syntax; use a union of literals or an as-const object."
  },
  {
    "selector": "TSModuleDeclaration[kind=\"namespace\"][declare!=true]",
    "message": "namespace is not erasable syntax; use a module."
  },
  {
    "selector": "UnaryExpression[operator=\"void\"] > CallExpression[callee.name=/^(first|last)ValueFrom$/]:not(:has(CallExpression[callee.name=\"catchError\"]))",
    "message": "void hides a rejection of firstValueFrom() or lastValueFrom(); await it, or handle the error in the pipe or in .catch()."
  },
  {
    "selector": ":matches(TSTypeReference[typeName.name=\"ReturnType\"], TSTypeQuery:not(TSTypeReference[typeName.name=\"ReturnType\"] TSTypeQuery)):not(TSTypeReference[typeName.name=\"Meta\"] *):matches(:not(TSTypeAliasDeclaration *), TSTypeAliasDeclaration TSTypeLiteral *)",
    "message": "An inline typeof or ReturnType hides the type; use its exported type, or name it once: type Timer = ReturnType<typeof setTimeout>."
  },
  {
    "selector": ":matches(:matches(CallExpression:matches([callee.name=/^(it|test)$/], [callee.object.name=/^(it|test)$/], [callee.callee.object.name=/^(it|test)$/], [callee.tag.object.name=/^(it|test)$/]) > :function:not(:has(:matches(CallExpression[callee.property.name=/^to(?!BeTruthy$|BeDefined$)/]:has(CallExpression[callee.name=\"expect\"]), CallExpression[callee.object.property.name=\"not\"], CallExpression[callee.name=/^(expect|assert)[A-Z]/]))) > BlockStatement > ExpressionStatement:last-child, CallExpression:matches([callee.name=/^(it|test)$/], [callee.object.name=/^(it|test)$/], [callee.callee.object.name=/^(it|test)$/], [callee.tag.object.name=/^(it|test)$/]) > ArrowFunctionExpression) > CallExpression[callee.property.name=\"toBeTruthy\"][callee.object.callee.name=\"expect\"][callee.object.arguments.0.type=\"Identifier\"][callee.object.arguments.0.name!=/^(is|has|should|can)[A-Z]/], :matches(:matches(Program, BlockStatement):not(:has(:matches(CallExpression[callee.property.name=/^to(?!BeTruthy$|BeDefined$)/]:has(CallExpression[callee.name=\"expect\"]), CallExpression[callee.object.property.name=\"not\"], CallExpression[callee.name=/^(expect|assert)[A-Z]/]))) > ExpressionStatement > CallExpression:matches([callee.name=/^(it|test)$/], [callee.object.name=/^(it|test)$/], [callee.callee.object.name=/^(it|test)$/], [callee.tag.object.name=/^(it|test)$/]) > :function:not(:has(:matches(CallExpression[callee.property.name=/^to(?!BeTruthy$|BeDefined$)/]:has(CallExpression[callee.name=\"expect\"]), CallExpression[callee.object.property.name=\"not\"], CallExpression[callee.name=/^(expect|assert)[A-Z]/]))) > BlockStatement > ExpressionStatement:last-child, :matches(Program, BlockStatement):not(:has(:matches(CallExpression[callee.property.name=/^to(?!BeTruthy$|BeDefined$)/]:has(CallExpression[callee.name=\"expect\"]), CallExpression[callee.object.property.name=\"not\"], CallExpression[callee.name=/^(expect|assert)[A-Z]/]))) > ExpressionStatement > CallExpression:matches([callee.name=/^(it|test)$/], [callee.object.name=/^(it|test)$/], [callee.callee.object.name=/^(it|test)$/], [callee.tag.object.name=/^(it|test)$/]) > ArrowFunctionExpression) > CallExpression[callee.property.name=\"toBeDefined\"][callee.object.callee.name=\"expect\"][callee.object.arguments.0.type=\"Identifier\"][callee.object.arguments.0.name!=/^(is|has|should|can)[A-Z]/])",
    "message": "The test ends on a check that the value exists; assert what the value is."
  },
  {
    "selector": "CallExpression[callee.property.name=/^(subscribe|addEventListener)$/] > :matches(:function, ObjectExpression).arguments CallExpression[callee.name=\"expect\"]:not(NewExpression[callee.name=\"Promise\"] *):not(CallExpression:matches([callee.name=/^(it|test)$/], [callee.object.name=/^(it|test)$/], [callee.callee.object.name=/^(it|test)$/], [callee.tag.object.name=/^(it|test)$/]) > :function:has(:matches(CallExpression[callee.object.name=\"expect\"][callee.property.name=/^(assertions|hasAssertions)$/], CallExpression[callee.object.name=\"Promise\"][callee.property.name=\"withResolvers\"], CallExpression[callee.property.name=/^toHaveBeenCalled/][callee.object.property.name!=\"not\"])) *)",
    "message": "The test passes when this callback never runs; record the value in the callback and assert on it afterwards."
  },
  {
    "selector": "CallExpression[callee.property.name=/^override(Component|Directive|Module|Pipe|Provider|Template|TemplateUsingTestingModule)$/][callee.object.type=\"CallExpression\"][arguments.length=2]",
    "message": "Give each TestBed override its own statement: TestBed.overrideProvider(...);"
  }
]
```

[Full entry on the TypeScript page](typescript.md#no-restricted-syntax)

### `vitest/max-nested-describe`

Nest `describe` blocks at most 3 deep. Join two levels into one, or move a group into its own file.

**Error**

Only in `*.spec.ts`

**Options**

```json
[
  {
    "max": 3
  }
]
```

**Wrong**

```ts
describe('Cart', () => {
  describe('checkout', () => {
    describe('with a coupon', () => {
      describe('that has expired', () => {
        it('charges the full price', () => {
          expect(checkout(expiredCoupon)).toBe(100);
        });
      });
    });
  });
});
```

**Right**

```ts
describe('Cart', () => {
  describe('checkout', () => {
    describe('with an expired coupon', () => {
      it('charges the full price', () => {
        expect(checkout(expiredCoupon)).toBe(100);
      });
    });
  });
});
```

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/max-nested-describe.md)

### `vitest/no-conditional-in-test`

Do not use `if` in a test. Check that a value exists with `assert()` from `vitest`, which also narrows its type.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
it('reads the first order', () => {
  const order = findOrder(1);

  if (!order) return;

  expect(order.total).toBe(42);
});
```

**Right**

```ts
it('reads the first order', () => {
  const order = findOrder(1);

  assert(order, 'order 1 is missing');

  expect(order.total).toBe(42);
});
```

In Wrong, the test passes when the order is missing. `0` and an empty string fail `assert(value)` too; for those, write `assert(value !== undefined, 'reason')`. To skip a test on purpose, use `it.skipIf()` with a condition that is known when the file loads, not one set in `beforeAll`.

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/no-conditional-in-test.md)

### `vitest/no-duplicate-hooks`

Use each hook, such as `beforeEach`, only once in a `describe` block. Put both steps into one hook.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
describe('Cart', () => {
  beforeEach(() => clearCart());
  beforeEach(() => addItem('book'));

  it('holds the book', () => {
    expect(itemsInCart()).toContain('book');
  });
});
```

**Right**

```ts
describe('Cart', () => {
  beforeEach(() => {
    clearCart();
    addItem('book');
  });

  it('holds the book', () => {
    expect(itemsInCart()).toContain('book');
  });
});
```

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/no-duplicate-hooks.md)

### `vitest/no-test-return-statement`

Do not return a value from a test. Make the test `async` and `await` the promise.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
it('loads the user', () => {
  return expect(loadUserName(1)).resolves.toBe('Ada');
});
```

**Right**

```ts
it('loads the user', async () => {
  await expect(loadUserName(1)).resolves.toBe('Ada');
});
```

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/no-test-return-statement.md)

### `vitest/prefer-comparison-matcher`

Compare numbers with a matcher such as `toBeGreaterThan()` or `toBeLessThanOrEqual()`. A failed test then shows both numbers, not only `false`.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
it('charges for shipping', () => {
  expect(shippingCost('abroad') > 10).toBe(true);
});
```

**Right**

```ts
it('charges for shipping', () => {
  expect(shippingCost('abroad')).toBeGreaterThan(10);
});
```

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/prefer-comparison-matcher.md)

### `vitest/prefer-each`

Create similar tests with `it.each` instead of a loop.

**Warning**

Only in `*.spec.ts`

**Wrong**

```ts
for (const email of ['ada', 'ada@', '@shop.com']) {
  it(`rejects ${email}`, () => {
    expect(isEmail(email)).toBe(false);
  });
}
```

**Right**

```ts
it.each(['ada', 'ada@', '@shop.com'])('rejects %s', (email) => {
  expect(isEmail(email)).toBe(false);
});
```

A loop inside one test is not reported. For a loop around a `describe` block, use `describe.each`.

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/prefer-each.md)

### `vitest/prefer-hooks-on-top`

Put hooks such as `beforeEach` above the tests of their block. They run for every test in the block, also for tests written above them.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
describe('Cart', () => {
  it('starts empty', () => {
    expect(cart.items).toHaveLength(0);
  });

  beforeEach(() => {
    cart.clear();
  });
});
```

**Right**

```ts
describe('Cart', () => {
  beforeEach(() => {
    cart.clear();
  });

  it('starts empty', () => {
    expect(cart.items).toHaveLength(0);
  });
});
```

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/prefer-hooks-on-top.md)

### `vitest/prefer-mock-promise-shorthand`

Let a mock return a promise with `mockResolvedValue()` or `mockRejectedValue()`.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
const loadUser = vi.fn().mockImplementation(() => Promise.resolve('Ada'));
const saveUser = vi.fn().mockReturnValue(Promise.reject(new Error('Offline')));
```

**Right**

```ts
const loadUser = vi.fn().mockResolvedValue('Ada');
const saveUser = vi.fn().mockRejectedValue(new Error('Offline'));
```

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/prefer-mock-promise-shorthand.md)

### `vitest/prefer-spy-on`

Replace a method with `vi.spyOn()` instead of assigning `vi.fn()` to it. Vitest can then put the original back with `vi.restoreAllMocks()`.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
it('stamps the order', () => {
  Date.now = vi.fn(() => 1000);

  expect(createOrder().createdAt).toBe(1000);
});
```

**Right**

```ts
it('stamps the order', () => {
  vi.spyOn(Date, 'now').mockImplementation(() => 1000);

  expect(createOrder().createdAt).toBe(1000);
});
```

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/prefer-spy-on.md)

### `vitest/prefer-strict-equal`

Compare objects and arrays with `toStrictEqual()`. `toEqual()` ignores keys that are `undefined` and does not compare classes.

**Warning**

Only in `*.spec.ts`

**Wrong**

```ts
it('reads the user', () => {
  expect(parseUser('Ada')).toEqual({ name: 'Ada' });
});
```

**Right**

```ts
it('reads the user', () => {
  expect(parseUser('Ada')).toStrictEqual({ name: 'Ada' });
});
```

If `parseUser` returns `{ name: 'Ada', email: undefined }`, Wrong passes and Right fails.

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/prefer-strict-equal.md)

### `vitest/prefer-to-be`

Compare numbers, strings and booleans with `toBe()`. Use `toBeNull()`, `toBeUndefined()` and `toBeNaN()` for those values.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
it('adds up the prices', () => {
  expect(totalOf([10, 32])).toEqual(42);
});
```

**Right**

```ts
it('adds up the prices', () => {
  expect(totalOf([10, 32])).toBe(42);
});
```

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/prefer-to-be.md)

### `vitest/prefer-to-contain`

Check for an item with `toContain()` instead of `includes()`. A failed test then shows the list, not only `false`.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
it('gives editors write access', () => {
  expect(rightsOf('editor').includes('write')).toBe(true);
});
```

**Right**

```ts
it('gives editors write access', () => {
  expect(rightsOf('editor')).toContain('write');
});
```

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/prefer-to-contain.md)

### `vitest/prefer-to-have-length`

Check a length with `toHaveLength()`. A failed test then shows the list, not only two numbers.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
it('finds both orders', () => {
  expect(findOrders('Ada').length).toBe(2);
});
```

**Right**

```ts
it('finds both orders', () => {
  expect(findOrders('Ada')).toHaveLength(2);
});
```

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/prefer-to-have-length.md)

### `vitest/prefer-vi-mocked`

Use `vi.mocked()` to get the mock type of a function instead of `as Mock`. It keeps the types of the function.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
it('loads the user', () => {
  (loadUser as Mock).mockResolvedValue('Ada');
});
```

**Right**

```ts
it('loads the user', () => {
  vi.mocked(loadUser).mockResolvedValue('Ada');
});
```

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/prefer-vi-mocked.md)

### `vitest/require-awaited-expect-poll`

Put `await` in front of `expect.poll()`. Without it, the test can end before the check has run.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
it('counts the orders', async () => {
  expect.poll(() => orders.length).toBe(2);
});
```

**Right**

```ts
it('counts the orders', async () => {
  await expect.poll(() => orders.length).toBe(2);
});
```

`expect.element()` needs `await` too. A check inside `await Promise.all([...])` is still reported, so await each one.

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/require-awaited-expect-poll.md)

### `vitest/require-to-throw-message`

Tell `toThrow()` which error you expect: a message, a pattern or an error class. Without it, any error passes.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
it('rejects an empty cart', () => {
  expect(() => checkout([])).toThrow();
});
```

**Right**

```ts
it('rejects an empty cart', () => {
  expect(() => checkout([])).toThrow('The cart is empty');
});
```

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/require-to-throw-message.md)

## From @vitest/eslint-plugin `recommended`

### `vitest/expect-expect`

Check a result with `expect` or `assert` in every test. A test without a check passes as long as nothing throws.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
it('adds an item', () => {
  cart.add('apple');
});
```

**Right**

```ts
it('adds an item', () => {
  cart.add('apple');

  expect(cart.items).toContain('apple');
});
```

Only calls to `expect` and `assert` in the test itself count, not those inside a helper such as `checkCart()`.

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/expect-expect.md)

### `vitest/no-commented-out-tests`

Do not leave tests in comments, where nobody notices that they no longer run. Turn the test on again or delete it.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
// it('removes an item', () => {
//   cart.remove('apple');
//
//   expect(cart.items).toHaveLength(0);
// });
```

**Right**

```ts
it('removes an item', () => {
  cart.remove('apple');

  expect(cart.items).toHaveLength(0);
});
```

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/no-commented-out-tests.md)

### `vitest/no-conditional-expect`

Do not call `expect` inside `if`, `catch` or another condition. If the condition is not met, the check never runs and the test still passes.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
it('rejects a negative amount', () => {
  try {
    pay(-1);
  } catch (error) {
    expect(error).toBeInstanceOf(RangeError);
  }
});
```

**Right**

```ts
it('rejects a negative amount', () => {
  expect(() => pay(-1)).toThrow(RangeError);
});
```

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/no-conditional-expect.md)

### `vitest/no-disabled-tests`

Do not skip tests. Fix the test and remove `skip`, or delete the test.

**Warning**

Only in `*.spec.ts`

**Wrong**

```ts
it.skip('applies the coupon', () => {
  expect(priceWith('SAVE10')).toBe(90);
});
```

**Right**

```ts
it('applies the coupon', () => {
  expect(priceWith('SAVE10')).toBe(90);
});
```

To plan a test that you have not written yet, use `it.todo('applies the coupon')`.

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/no-disabled-tests.md)

### `vitest/no-focused-tests`

Remove `only` before you commit. It switches off all other tests in the file.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
it.only('applies the coupon', () => {
  expect(priceWith('SAVE10')).toBe(90);
});
```

**Right**

```ts
it('applies the coupon', () => {
  expect(priceWith('SAVE10')).toBe(90);
});
```

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/no-focused-tests.md)

### `vitest/no-identical-title`

Give each test in a block its own title, so that a failure tells you which test it was.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
describe('isEmail', () => {
  it('rejects a bad address', () => {
    expect(isEmail('ada')).toBe(false);
  });

  it('rejects a bad address', () => {
    expect(isEmail('@shop.com')).toBe(false);
  });
});
```

**Right**

```ts
describe('isEmail', () => {
  it('rejects an address without a domain', () => {
    expect(isEmail('ada')).toBe(false);
  });

  it('rejects an address without a name', () => {
    expect(isEmail('@shop.com')).toBe(false);
  });
});
```

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/no-identical-title.md)

### `vitest/no-import-node-test`

Import `it`, `describe` and the hooks from `vitest`. Vitest does not run tests made with `node:test`.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
import { it } from 'node:test';
import { expect } from 'vitest';

it('adds up the prices', () => {
  expect(totalOf([10, 32])).toBe(42);
});
```

**Right**

```ts
import { expect, it } from 'vitest';

it('adds up the prices', () => {
  expect(totalOf([10, 32])).toBe(42);
});
```

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/no-import-node-test.md)

### `vitest/no-interpolation-in-snapshots`

Write the full text in an inline snapshot, without `${}`. Vitest replaces the snapshot with plain text when it updates it, and the variable is lost.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
it('greets the user', () => {
  const name = 'Ada';

  expect(greet(name)).toMatchInlineSnapshot(`"Hello ${name}"`);
});
```

**Right**

```ts
it('greets the user', () => {
  const name = 'Ada';

  expect(greet(name)).toMatchInlineSnapshot(`"Hello Ada"`);
});
```

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/no-interpolation-in-snapshots.md)

### `vitest/no-mocks-import`

Do not import from a `__mocks__` folder. Call `vi.mock()` and import the original file; Vitest then uses the mock from `__mocks__`.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
import { loadUser } from './__mocks__/users';

it('loads the user', async () => {
  await expect(loadUser(1)).resolves.toBe('Ada');
});
```

**Right**

```ts
import { loadUser } from './users';

vi.mock('./users');

it('loads the user', async () => {
  await expect(loadUser(1)).resolves.toBe('Ada');
});
```

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/no-mocks-import.md)

### `vitest/no-standalone-expect`

Call `expect` inside `it` or `test`. Elsewhere in a `describe` block it runs while Vitest collects the tests, and belongs to none of them.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
describe('Cart', () => {
  const cart = createCart();

  expect(cart.items).toHaveLength(0);
});
```

**Right**

```ts
describe('Cart', () => {
  const cart = createCart();

  it('starts empty', () => {
    expect(cart.items).toHaveLength(0);
  });
});
```

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/no-standalone-expect.md)

### `vitest/no-unneeded-async-expect-function`

Pass the promise to `expect` directly, without an `async` function around it.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
it('rejects an unknown user', async () => {
  await expect(async () => {
    await loadUser(0);
  }).rejects.toThrow('Not found');
});
```

**Right**

```ts
it('rejects an unknown user', async () => {
  await expect(loadUser(0)).rejects.toThrow('Not found');
});
```

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/no-unneeded-async-expect-function.md)

### `vitest/prefer-called-exactly-once-with`

Use `toHaveBeenCalledExactlyOnceWith()` instead of `toHaveBeenCalledOnce()` together with `toHaveBeenCalledWith()`.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
it('sends one email', () => {
  placeOrder('ada@shop.com');

  expect(sendEmail).toHaveBeenCalledOnce();
  expect(sendEmail).toHaveBeenCalledWith('ada@shop.com');
});
```

**Right**

```ts
it('sends one email', () => {
  placeOrder('ada@shop.com');

  expect(sendEmail).toHaveBeenCalledExactlyOnceWith('ada@shop.com');
});
```

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/prefer-called-exactly-once-with.md)

### `vitest/require-local-test-context-for-concurrent-snapshots`

Take `expect` from the parameter of a concurrent test when it checks a snapshot. With the shared `expect`, Vitest cannot tell which test the snapshot belongs to.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
it.concurrent('renders the invoice', async () => {
  expect(await renderInvoice(1)).toMatchSnapshot();
});

it.concurrent('renders the receipt', async () => {
  expect(await renderReceipt(1)).toMatchSnapshot();
});
```

**Right**

```ts
it.concurrent('renders the invoice', async ({ expect }) => {
  expect(await renderInvoice(1)).toMatchSnapshot();
});

it.concurrent('renders the receipt', async ({ expect }) => {
  expect(await renderReceipt(1)).toMatchSnapshot();
});
```

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/require-local-test-context-for-concurrent-snapshots.md)

### `vitest/valid-describe-callback`

Give `describe` a name and a function that takes no parameters and returns nothing.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
describe('Cart', () =>
  it('starts empty', () => {
    expect(createCart().items).toHaveLength(0);
  }));
```

**Right**

```ts
describe('Cart', () => {
  it('starts empty', () => {
    expect(createCart().items).toHaveLength(0);
  });
});
```

Without braces, the arrow function in Wrong returns the result of `it()`. Parameters are allowed in `describe.each` and `describe.for`.

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/valid-describe-callback.md)

### `vitest/valid-expect`

Give `expect` one value, call a matcher on it, and `await` it when you use `resolves` or `rejects`. Otherwise the test passes without a check.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
it('opens the shop', () => {
  expect(isOpen('Monday'));
});

it('rejects an unknown user', () => {
  expect(loadUser(0)).rejects.toThrow('Not found');
});
```

**Right**

```ts
it('opens the shop', () => {
  expect(isOpen('Monday')).toBe(true);
});

it('rejects an unknown user', async () => {
  await expect(loadUser(0)).rejects.toThrow('Not found');
});
```

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/valid-expect.md)

### `vitest/valid-expect-in-promise`

Use `await` on a promise that has an `expect` in its `then` or `catch`. Otherwise the test ends before the check runs.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
it('loads the user', () => {
  loadUser(1).then((user) => {
    expect(user.name).toBe('Ada');
  });
});
```

**Right**

```ts
it('loads the user', async () => {
  await loadUser(1).then((user) => {
    expect(user.name).toBe('Ada');
  });
});
```

Shorter: `const user = await loadUser(1);`, then `expect` on the next line.

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/valid-expect-in-promise.md)

### `vitest/valid-title`

Write the title as text that is not empty, has no spaces at the start or end, and does not repeat the function name, such as `it`.

**Error**

Only in `*.spec.ts`

**Wrong**

```ts
describe('', () => {
  it('it adds up the prices', () => {
    expect(totalOf([10, 32])).toBe(42);
  });

  it('returns 0 for an empty cart ', () => {
    expect(totalOf([])).toBe(0);
  });
});
```

**Right**

```ts
describe('totalOf', () => {
  it('adds up the prices', () => {
    expect(totalOf([10, 32])).toBe(42);
  });

  it('returns 0 for an empty cart', () => {
    expect(totalOf([])).toBe(0);
  });
});
```

The last title in Wrong ends with a space.

[Rule documentation](https://github.com/vitest-dev/eslint-plugin-vitest/blob/main/docs/rules/valid-title.md)
