import type { RuleExample } from '../../common/rule-docs.type.ts';

export const VITEST_RECOMMENDED_EXAMPLES: RuleExample[] = [
  {
    rule: 'vitest/expect-expect',
    summary:
      'Check a result with `expect` or `assert` in every test. A test without a check passes as long as nothing throws.',
    wrong: `it('adds an item', () => {
  cart.add('apple');
});
`,
    right: `it('adds an item', () => {
  cart.add('apple');

  expect(cart.items).toContain('apple');
});
`,
    note: 'Only calls to `expect` and `assert` in the test itself count, not those inside a helper such as `checkCart()`.'
  },
  {
    rule: 'vitest/no-commented-out-tests',
    summary:
      'Do not leave tests in comments, where nobody notices that they no longer run. Turn the test on again or delete it.',
    wrong: `// it('removes an item', () => {
//   cart.remove('apple');
//
//   expect(cart.items).toHaveLength(0);
// });
`,
    right: `it('removes an item', () => {
  cart.remove('apple');

  expect(cart.items).toHaveLength(0);
});
`
  },
  {
    rule: 'vitest/no-conditional-expect',
    summary:
      'Do not call `expect` inside `if`, `catch` or another condition. If the condition is not met, the check never runs and the test still passes.',
    wrong: `it('rejects a negative amount', () => {
  try {
    pay(-1);
  } catch (error) {
    expect(error).toBeInstanceOf(RangeError);
  }
});
`,
    right: `it('rejects a negative amount', () => {
  expect(() => pay(-1)).toThrow(RangeError);
});
`
  },
  {
    rule: 'vitest/no-disabled-tests',
    summary:
      'Do not skip tests. Fix the test and remove `skip`, or delete the test.',
    wrong: `it.skip('applies the coupon', () => {
  expect(priceWith('SAVE10')).toBe(90);
});
`,
    right: `it('applies the coupon', () => {
  expect(priceWith('SAVE10')).toBe(90);
});
`,
    note: "To plan a test that you have not written yet, use `it.todo('applies the coupon')`."
  },
  {
    rule: 'vitest/no-focused-tests',
    summary:
      'Remove `only` before you commit. It switches off all other tests in the file.',
    wrong: `it.only('applies the coupon', () => {
  expect(priceWith('SAVE10')).toBe(90);
});
`,
    right: `it('applies the coupon', () => {
  expect(priceWith('SAVE10')).toBe(90);
});
`
  },
  {
    rule: 'vitest/no-identical-title',
    summary:
      'Give each test in a block its own title, so that a failure tells you which test it was.',
    wrong: `describe('isEmail', () => {
  it('rejects a bad address', () => {
    expect(isEmail('ada')).toBe(false);
  });

  it('rejects a bad address', () => {
    expect(isEmail('@shop.com')).toBe(false);
  });
});
`,
    right: `describe('isEmail', () => {
  it('rejects an address without a domain', () => {
    expect(isEmail('ada')).toBe(false);
  });

  it('rejects an address without a name', () => {
    expect(isEmail('@shop.com')).toBe(false);
  });
});
`
  },
  {
    rule: 'vitest/no-import-node-test',
    summary:
      'Import `it`, `describe` and the hooks from `vitest`. Vitest does not run tests made with `node:test`.',
    wrong: `import { it } from 'node:test';
import { expect } from 'vitest';

it('adds up the prices', () => {
  expect(totalOf([10, 32])).toBe(42);
});
`,
    right: `import { expect, it } from 'vitest';

it('adds up the prices', () => {
  expect(totalOf([10, 32])).toBe(42);
});
`
  },
  {
    rule: 'vitest/no-interpolation-in-snapshots',
    summary:
      'Write the full text in an inline snapshot, without `${}`. Vitest replaces the snapshot with plain text when it updates it, and the variable is lost.',
    wrong: `it('greets the user', () => {
  const name = 'Ada';

  expect(greet(name)).toMatchInlineSnapshot(\`"Hello \${name}"\`);
});
`,
    right: `it('greets the user', () => {
  const name = 'Ada';

  expect(greet(name)).toMatchInlineSnapshot(\`"Hello Ada"\`);
});
`
  },
  {
    rule: 'vitest/no-mocks-import',
    summary:
      'Do not import from a `__mocks__` folder. Call `vi.mock()` and import the original file; Vitest then uses the mock from `__mocks__`.',
    wrong: `import { loadUser } from './__mocks__/users';

it('loads the user', async () => {
  await expect(loadUser(1)).resolves.toBe('Ada');
});
`,
    right: `import { loadUser } from './users';

vi.mock('./users');

it('loads the user', async () => {
  await expect(loadUser(1)).resolves.toBe('Ada');
});
`
  },
  {
    rule: 'vitest/no-standalone-expect',
    summary:
      'Call `expect` inside `it` or `test`. Elsewhere in a `describe` block it runs while Vitest collects the tests, and belongs to none of them.',
    wrong: `describe('Cart', () => {
  const cart = createCart();

  expect(cart.items).toHaveLength(0);
});
`,
    right: `describe('Cart', () => {
  const cart = createCart();

  it('starts empty', () => {
    expect(cart.items).toHaveLength(0);
  });
});
`
  },
  {
    rule: 'vitest/no-unneeded-async-expect-function',
    summary:
      'Pass the promise to `expect` directly, without an `async` function around it.',
    wrong: `it('rejects an unknown user', async () => {
  await expect(async () => {
    await loadUser(0);
  }).rejects.toThrow('Not found');
});
`,
    right: `it('rejects an unknown user', async () => {
  await expect(loadUser(0)).rejects.toThrow('Not found');
});
`
  },
  {
    rule: 'vitest/prefer-called-exactly-once-with',
    summary:
      'Use `toHaveBeenCalledExactlyOnceWith()` instead of `toHaveBeenCalledOnce()` together with `toHaveBeenCalledWith()`.',
    wrong: `it('sends one email', () => {
  placeOrder('ada@shop.com');

  expect(sendEmail).toHaveBeenCalledOnce();
  expect(sendEmail).toHaveBeenCalledWith('ada@shop.com');
});
`,
    right: `it('sends one email', () => {
  placeOrder('ada@shop.com');

  expect(sendEmail).toHaveBeenCalledExactlyOnceWith('ada@shop.com');
});
`
  },
  {
    rule: 'vitest/require-local-test-context-for-concurrent-snapshots',
    summary:
      'Take `expect` from the parameter of a concurrent test when it checks a snapshot. With the shared `expect`, Vitest cannot tell which test the snapshot belongs to.',
    wrong: `it.concurrent('renders the invoice', async () => {
  expect(await renderInvoice(1)).toMatchSnapshot();
});

it.concurrent('renders the receipt', async () => {
  expect(await renderReceipt(1)).toMatchSnapshot();
});
`,
    right: `it.concurrent('renders the invoice', async ({ expect }) => {
  expect(await renderInvoice(1)).toMatchSnapshot();
});

it.concurrent('renders the receipt', async ({ expect }) => {
  expect(await renderReceipt(1)).toMatchSnapshot();
});
`
  },
  {
    rule: 'vitest/valid-describe-callback',
    summary:
      'Give `describe` a name and a function that takes no parameters and returns nothing.',
    wrong: `describe('Cart', () =>
  it('starts empty', () => {
    expect(createCart().items).toHaveLength(0);
  }));
`,
    right: `describe('Cart', () => {
  it('starts empty', () => {
    expect(createCart().items).toHaveLength(0);
  });
});
`,
    note: 'Without braces, the arrow function in Wrong returns the result of `it()`. Parameters are allowed in `describe.each` and `describe.for`.'
  },
  {
    rule: 'vitest/valid-expect',
    summary:
      'Give `expect` one value, call a matcher on it, and `await` it when you use `resolves` or `rejects`. Otherwise the test passes without a check.',
    wrong: `it('opens the shop', () => {
  expect(isOpen('Monday'));
});

it('rejects an unknown user', () => {
  expect(loadUser(0)).rejects.toThrow('Not found');
});
`,
    right: `it('opens the shop', () => {
  expect(isOpen('Monday')).toBe(true);
});

it('rejects an unknown user', async () => {
  await expect(loadUser(0)).rejects.toThrow('Not found');
});
`
  },
  {
    rule: 'vitest/valid-expect-in-promise',
    summary:
      'Use `await` on a promise that has an `expect` in its `then` or `catch`. Otherwise the test ends before the check runs.',
    wrong: `it('loads the user', () => {
  loadUser(1).then((user) => {
    expect(user.name).toBe('Ada');
  });
});
`,
    right: `it('loads the user', async () => {
  await loadUser(1).then((user) => {
    expect(user.name).toBe('Ada');
  });
});
`,
    note: 'Shorter: `const user = await loadUser(1);`, then `expect` on the next line.'
  },
  {
    rule: 'vitest/valid-title',
    summary:
      'Write the title as text that is not empty, has no spaces at the start or end, and does not repeat the function name, such as `it`.',
    wrong: `describe('', () => {
  it('it adds up the prices', () => {
    expect(totalOf([10, 32])).toBe(42);
  });

  it('returns 0 for an empty cart ', () => {
    expect(totalOf([])).toBe(0);
  });
});
`,
    right: `describe('totalOf', () => {
  it('adds up the prices', () => {
    expect(totalOf([10, 32])).toBe(42);
  });

  it('returns 0 for an empty cart', () => {
    expect(totalOf([])).toBe(0);
  });
});
`,
    note: 'The last title in Wrong ends with a space.'
  }
];
