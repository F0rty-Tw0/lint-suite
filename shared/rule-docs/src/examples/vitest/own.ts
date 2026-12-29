import type { RuleExample } from '../../common/rule-docs.type.ts';

export const VITEST_OWN_EXAMPLES: RuleExample[] = [
  {
    rule: 'vitest/max-nested-describe',
    summary: 'Nest `describe` blocks at most 3 deep. Join two levels into one, or move a group into its own file.',
    wrong: `describe('Cart', () => {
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
`,
    right: `describe('Cart', () => {
  describe('checkout', () => {
    describe('with an expired coupon', () => {
      it('charges the full price', () => {
        expect(checkout(expiredCoupon)).toBe(100);
      });
    });
  });
});
`
  },
  {
    rule: 'vitest/prefer-to-be',
    summary:
      'Compare numbers, strings and booleans with `toBe()`. Use `toBeNull()`, `toBeUndefined()` and `toBeNaN()` for those values.',
    wrong: `it('adds up the prices', () => {
  expect(totalOf([10, 32])).toEqual(42);
});
`,
    right: `it('adds up the prices', () => {
  expect(totalOf([10, 32])).toBe(42);
});
`
  },
  {
    rule: 'vitest/prefer-to-contain',
    summary: 'Check for an item with `toContain()` instead of `includes()`. A failed test then shows the list, not only `false`.',
    wrong: `it('gives editors write access', () => {
  expect(rightsOf('editor').includes('write')).toBe(true);
});
`,
    right: `it('gives editors write access', () => {
  expect(rightsOf('editor')).toContain('write');
});
`
  },
  {
    rule: 'vitest/prefer-to-have-length',
    summary: 'Check a length with `toHaveLength()`. A failed test then shows the list, not only two numbers.',
    wrong: `it('finds both orders', () => {
  expect(findOrders('Ada').length).toBe(2);
});
`,
    right: `it('finds both orders', () => {
  expect(findOrders('Ada')).toHaveLength(2);
});
`
  },
  {
    rule: 'vitest/prefer-comparison-matcher',
    summary:
      'Compare numbers with a matcher such as `toBeGreaterThan()` or `toBeLessThanOrEqual()`. A failed test then shows both numbers, not only `false`.',
    wrong: `it('charges for shipping', () => {
  expect(shippingCost('abroad') > 10).toBe(true);
});
`,
    right: `it('charges for shipping', () => {
  expect(shippingCost('abroad')).toBeGreaterThan(10);
});
`
  },
  {
    rule: 'vitest/prefer-strict-equal',
    summary:
      'Compare objects and arrays with `toStrictEqual()`. `toEqual()` ignores keys that are `undefined` and does not compare classes.',
    wrong: `it('reads the user', () => {
  expect(parseUser('Ada')).toEqual({ name: 'Ada' });
});
`,
    right: `it('reads the user', () => {
  expect(parseUser('Ada')).toStrictEqual({ name: 'Ada' });
});
`,
    note: "If `parseUser` returns `{ name: 'Ada', email: undefined }`, Wrong passes and Right fails."
  },
  {
    rule: 'vitest/prefer-spy-on',
    summary:
      'Replace a method with `vi.spyOn()` instead of assigning `vi.fn()` to it. Vitest can then put the original back with `vi.restoreAllMocks()`.',
    wrong: `it('stamps the order', () => {
  Date.now = vi.fn(() => 1000);

  expect(createOrder().createdAt).toBe(1000);
});
`,
    right: `it('stamps the order', () => {
  vi.spyOn(Date, 'now').mockImplementation(() => 1000);

  expect(createOrder().createdAt).toBe(1000);
});
`
  },
  {
    rule: 'vitest/prefer-hooks-on-top',
    summary:
      'Put hooks such as `beforeEach` above the tests of their block. They run for every test in the block, also for tests written above them.',
    wrong: `describe('Cart', () => {
  it('starts empty', () => {
    expect(cart.items).toHaveLength(0);
  });

  beforeEach(() => {
    cart.clear();
  });
});
`,
    right: `describe('Cart', () => {
  beforeEach(() => {
    cart.clear();
  });

  it('starts empty', () => {
    expect(cart.items).toHaveLength(0);
  });
});
`
  },
  {
    rule: 'vitest/prefer-each',
    summary: 'Create similar tests with `it.each` instead of a loop.',
    wrong: `for (const email of ['ada', 'ada@', '@shop.com']) {
  it(\`rejects \${email}\`, () => {
    expect(isEmail(email)).toBe(false);
  });
}
`,
    right: `it.each(['ada', 'ada@', '@shop.com'])('rejects %s', (email) => {
  expect(isEmail(email)).toBe(false);
});
`,
    note: 'A loop inside one test is not reported. For a loop around a `describe` block, use `describe.each`.'
  },
  {
    rule: 'vitest/no-test-return-statement',
    summary: 'Do not return a value from a test. Make the test `async` and `await` the promise.',
    wrong: `it('loads the user', () => {
  return expect(loadUserName(1)).resolves.toBe('Ada');
});
`,
    right: `it('loads the user', async () => {
  await expect(loadUserName(1)).resolves.toBe('Ada');
});
`
  },
  {
    rule: 'vitest/prefer-mock-promise-shorthand',
    summary: 'Let a mock return a promise with `mockResolvedValue()` or `mockRejectedValue()`.',
    wrong: `const loadUser = vi.fn().mockImplementation(() => Promise.resolve('Ada'));
const saveUser = vi.fn().mockReturnValue(Promise.reject(new Error('Offline')));
`,
    right: `const loadUser = vi.fn().mockResolvedValue('Ada');
const saveUser = vi.fn().mockRejectedValue(new Error('Offline'));
`
  },
  {
    rule: 'vitest/require-awaited-expect-poll',
    summary: 'Put `await` in front of `expect.poll()`. Without it, the test can end before the check has run.',
    wrong: `it('counts the orders', async () => {
  expect.poll(() => orders.length).toBe(2);
});
`,
    right: `it('counts the orders', async () => {
  await expect.poll(() => orders.length).toBe(2);
});
`,
    note: '`expect.element()` needs `await` too. A check inside `await Promise.all([...])` is still reported, so await each one.'
  },
  {
    rule: 'vitest/no-conditional-in-test',
    summary: 'Do not use `if` in a test. Check that a value exists with `assert()` from `vitest`, which also narrows its type.',
    wrong: `it('reads the first order', () => {
  const order = findOrder(1);

  if (!order) return;

  expect(order.total).toBe(42);
});
`,
    right: `it('reads the first order', () => {
  const order = findOrder(1);

  assert(order, 'order 1 is missing');

  expect(order.total).toBe(42);
});
`,
    note: "In Wrong, the test passes when the order is missing. `0` and an empty string fail `assert(value)` too; for those, write `assert(value !== undefined, 'reason')`. To skip a test on purpose, use `it.skipIf()` with a condition that is known when the file loads, not one set in `beforeAll`."
  },
  {
    rule: 'vitest/no-duplicate-hooks',
    summary: 'Use each hook, such as `beforeEach`, only once in a `describe` block. Put both steps into one hook.',
    wrong: `describe('Cart', () => {
  beforeEach(() => clearCart());
  beforeEach(() => addItem('book'));

  it('holds the book', () => {
    expect(itemsInCart()).toContain('book');
  });
});
`,
    right: `describe('Cart', () => {
  beforeEach(() => {
    clearCart();
    addItem('book');
  });

  it('holds the book', () => {
    expect(itemsInCart()).toContain('book');
  });
});
`
  },
  {
    rule: 'vitest/require-to-throw-message',
    summary: 'Tell `toThrow()` which error you expect: a message, a pattern or an error class. Without it, any error passes.',
    wrong: `it('rejects an empty cart', () => {
  expect(() => checkout([])).toThrow();
});
`,
    right: `it('rejects an empty cart', () => {
  expect(() => checkout([])).toThrow('The cart is empty');
});
`
  },
  {
    rule: 'vitest/prefer-vi-mocked',
    summary: 'Use `vi.mocked()` to get the mock type of a function instead of `as Mock`. It keeps the types of the function.',
    wrong: `it('loads the user', () => {
  (loadUser as Mock).mockResolvedValue('Ada');
});
`,
    right: `it('loads the user', () => {
  vi.mocked(loadUser).mockResolvedValue('Ada');
});
`
  },
  {
    rule: 'local/no-weak-optional-expect',
    summary: 'Do not use `?.` in `expect()` when the check also passes on a missing value. Check the value with `assert()` first.',
    wrong: `it('saves without an error', () => {
  const result = saveOrder(1);

  expect(result?.error).toBeUndefined();
});
`,
    right: `it('saves without an error', () => {
  const result = saveOrder(1);

  assert(result, 'saveOrder() returned nothing');

  expect(result.error).toBeUndefined();
});
`,
    note: "`expect(result?.error).toBe('timeout')` is fine, because it fails when `result` is missing."
  },
  {
    rule: 'local/spec-beside-module',
    summary:
      'Put a spec beside each file with a class or a function in `domain-logic/` and `utils/`. Elsewhere below `src/`, only a file that also decides something needs one, such as with an `if`, a loop or `??`.',
    wrong: {
      'src/domain-logic/order-total.ts': `export const orderTotal = (price: number, amount: number): number => price * amount;
`
    },
    right: {
      'src/domain-logic/order-total.ts': `export const orderTotal = (price: number, amount: number): number => price * amount;
`,
      'src/domain-logic/order-total.spec.ts': `import { expect, it } from 'vitest';

import { orderTotal } from './order-total';

it('multiplies the price by the amount', () => {
  expect(orderTotal(20, 2)).toBe(40);
});
`
    },
    note: 'A spec for one part counts too, such as `order-total.discount.spec.ts`. Files such as `*.type.ts`, `*.const.ts`, `*.routes.ts`, `index.ts` and `main.ts` need no spec. List a file that a spec in another folder covers under `ignore`.'
  }
];
