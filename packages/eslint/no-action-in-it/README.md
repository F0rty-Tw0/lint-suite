# @lint-suite/eslint-no-action-in-it

An ESLint rule for Vitest tests. It reports an action directly inside an `it` or `test` block. The action belongs in a `beforeEach` or in the `describe` block, and the test only asserts.

## Compatibility

Requires ESLint `^10.17.0` and TypeScript `>=6.0.3 <6.1.0`. The package is built and tested with Node.js 24.

## Installation

```sh
pnpm add -D @lint-suite/eslint-no-action-in-it eslint@^10.17.0 typescript@~6.0.3 typescript-eslint@^8.69.0
```

## Configuration

The plugin does not configure a parser. This flat config parses TypeScript files:

```js
import plugin from '@lint-suite/eslint-no-action-in-it';
import tseslint from 'typescript-eslint';

export default [
  {
    files: ['**/*.spec.ts', '**/*.test.ts'],
    languageOptions: { parser: tseslint.parser },
    plugins: { 'no-action-in-it': plugin },
    rules: { 'no-action-in-it/no-action-in-it': 'error' }
  }
];
```

Do not enable it for Playwright tests: they act and assert in turns.

## Options

| Option               | Type       | Default                            | Meaning                                                  |
| -------------------- | ---------- | ---------------------------------- | -------------------------------------------------------- |
| `assertionPatterns`  | `string[]` | `['^(expect\|assert)([A-Z_]\|$)']` | Regular expressions for the names of assertion functions |
| `allowAwaitedValues` | `boolean`  | `false`                            | Allow a variable that takes its value from an `await`    |

`assertionPatterns` replaces the default list. The default matches `expect`, `assert`, `expectTypeOf`, `assertType` and your own helpers such as `expectOrder()`. To allow `http.verify()` too, add a pattern:

```js
export default {
  rules: {
    'no-action-in-it/no-action-in-it': ['error', { assertionPatterns: ['^(expect|assert)([A-Z_]|$)', '^verify$'] }]
  }
};
```

Set `allowAwaitedValues` when your tests read values with `await`, such as `const text = await response.text()`. The rule cannot tell such a read from an action.

## What it reports

The rule looks at the statements directly in the function of an `it` or `test` call, also with `.only`, `.skip`, `.concurrent`, `.sequential`, `.fails`, `.each`, `.for`, `.runIf` and `.skipIf`.

- A call that is no assertion, such as `save()`, `button.click()` or `vi.useFakeTimers()`.
- An assignment, `count++`, `delete order.name` and `new Order()` without a variable.
- A variable that takes its value from an `await`, such as `const order = await save()`.

A call is an assertion when the first name of its chain or the name it calls matches `assertionPatterns`: `expect(a).toBe(1)`, `expect.soft(a).toBe(1)`, `page.assertVisible()`. A member named `expect` or `assert` counts anywhere in the chain: `t.expect(a).toBe(1)`, `chai.assert.equal(a, 1)`. These pass too:

- A call whose inline callback asserts: `orders.forEach((order) => { expect(order.id).toBe(1); })` and `vi.waitFor(() => { expect(a).toBe(1); })`.
- `Promise.all()` with assertions.
- `skip()` and `annotate()` from the test context, also under another name: `({ skip: leave }) => { leave(); }`.
- `onTestFinished()` and `onTestFailed()`. They register what runs after the test.

## Known limits

These are not reported:

- A variable without `await`, such as `const order = save()`. The rule cannot tell an action from a plain read there.
- An action inside `expect()`, such as `expect(save()).toBe(1)`.
- An action inside an `if`, a loop or a `try` block of the test.
- An action beside an assertion in the same callback.
- A test without a block, such as `it('saves', () => save())`, and a test function that comes from a call, such as `it('saves', withOrders(() => { … }))`.

There is no autofix, because a move to `beforeEach` changes what other tests see.

## Examples

Each snippet below is checked by this rule alone, not by an entire ESLint configuration.

### Valid examples

#### 1. Act in the `describe` block

```ts
describe('WHEN the order is saved', () => {
  const order = saveOrder('Ada');

  it('THEN it has the name', () => {
    expect(order.name).toBe('Ada');
  });
});
```

#### 2. Act in a `beforeEach`

```ts
describe('WHEN the order is loaded', () => {
  let order: Order;

  beforeEach(async () => {
    order = await loadOrder(1);
  });

  it('THEN it has the name', () => {
    expect(order.name).toBe('Ada');
  });
});
```

#### 3. Read a value before the assertion

```ts
it('THEN the first order is new', () => {
  const [first] = orders;

  expect(first.isNew).toBe(true);
});
```

### Invalid examples

#### 1. Call a function

```ts
it('closes the order', () => {
  service.close(order);

  expect(order.isClosed).toBe(true);
});
```

#### 2. Wait for the result of an action

```ts
it('saves the order', async () => {
  const order = await saveOrder('Ada');

  expect(order.name).toBe('Ada');
});
```

#### 3. Set up a mock

```ts
it('shows the date', () => {
  vi.setSystemTime(0);

  expect(today()).toBe('1970-01-01');
});
```

The named `noActionInItRule` export is for composed plugin registries.
