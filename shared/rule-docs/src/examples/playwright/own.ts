import type { RuleExample } from '../../common/rule-docs.type.ts';

export const PLAYWRIGHT_OWN_EXAMPLES: RuleExample[] = [
  {
    rule: 'playwright/prefer-native-locators',
    summary:
      'Use the locator method made for the attribute, such as `getByTestId()`, `getByRole()` or `getByLabel()`, instead of an attribute selector in `locator()`.',
    wrong: `test.describe('Cart', () => {
  test('shows the total', async ({ page }) => {
    const total = page.locator('[data-testid="cart-total"]');

    await expect(total).toHaveText('€12.00');
  });
});
`,
    right: `test.describe('Cart', () => {
  test('shows the total', async ({ page }) => {
    const total = page.getByTestId('cart-total');

    await expect(total).toHaveText('€12.00');
  });
});
`
  },
  {
    rule: 'playwright/no-nth-methods',
    summary:
      'Find an element by what the user sees, not by its position with `first()`, `last()` or `nth()`. The position changes when the page gets more elements.',
    wrong: `test.describe('Cart', () => {
  test('removes a product', async ({ page }) => {
    const product = page.getByRole('listitem').nth(1);

    await product.getByRole('button', { name: 'Remove' }).click();
    await expect(page.getByText('Blue mug')).toBeHidden();
  });
});
`,
    right: `test.describe('Cart', () => {
  test('removes a product', async ({ page }) => {
    const product = page.getByRole('listitem').filter({ hasText: 'Blue mug' });

    await product.getByRole('button', { name: 'Remove' }).click();
    await expect(page.getByText('Blue mug')).toBeHidden();
  });
});
`
  },
  {
    rule: 'playwright/prefer-to-be',
    summary:
      'Compare numbers, strings and booleans with `toBe()`. For `null`, `undefined` and `NaN` use `toBeNull()`, `toBeUndefined()` and `toBeNaN()`.',
    wrong: `test.describe('Orders API', () => {
  test('lists the orders', async ({ request }) => {
    const response = await request.get('/api/orders');

    expect(response.status()).toEqual(200);
  });
});
`,
    right: `test.describe('Orders API', () => {
  test('lists the orders', async ({ request }) => {
    const response = await request.get('/api/orders');

    expect(response.status()).toBe(200);
  });
});
`
  },
  {
    rule: 'playwright/prefer-comparison-matcher',
    summary:
      'Compare numbers with a matcher such as `toBeGreaterThan()` or `toBeLessThan()`. A failed test then shows the number, not only `false`.',
    wrong: `test.describe('Orders API', () => {
  test('has open orders', async ({ request }) => {
    const response = await request.get('/api/orders');
    const { total } = await response.json();

    expect(total > 0).toBe(true);
  });
});
`,
    right: `test.describe('Orders API', () => {
  test('has open orders', async ({ request }) => {
    const response = await request.get('/api/orders');
    const { total } = await response.json();

    expect(total).toBeGreaterThan(0);
  });
});
`
  },
  {
    rule: 'playwright/require-top-level-describe',
    summary: 'Put every test and hook inside a `test.describe` block.',
    wrong: `test('shows the empty cart', async ({ page }) => {
  await page.goto('/cart');
  await expect(page.getByText('Your cart is empty')).toBeVisible();
});
`,
    right: `test.describe('Cart', () => {
  test('shows the empty cart', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });
});
`
  },
  {
    rule: 'playwright/no-export',
    summary: 'Do not export anything from a test file. Move shared code to a file without tests and import it from there.',
    wrong: {
      'login.e2e.ts': `import { expect, test } from '@playwright/test';

export const LOGIN_PATH = '/login';

test.describe('Login', () => {
  test('shows the form', async ({ page }) => {
    await page.goto(LOGIN_PATH);
    await expect(page.getByLabel('Password')).toBeVisible();
  });
});
`
    },
    right: {
      'login.e2e.ts': `import { expect, test } from '@playwright/test';

import { LOGIN_PATH } from './login-path';

test.describe('Login', () => {
  test('shows the form', async ({ page }) => {
    await page.goto(LOGIN_PATH);
    await expect(page.getByLabel('Password')).toBeVisible();
  });
});
`,
      'login-path.ts': `export const LOGIN_PATH = '/login';
`
    }
  },
  {
    rule: 'playwright/no-test-return-statement',
    summary: 'Do not return a value from a test. Use `await` for the last assertion.',
    wrong: `test.describe('Cart', () => {
  test('shows the empty cart', async ({ page }) => {
    await page.goto('/cart');

    return expect(page.getByText('Your cart is empty')).toBeVisible();
  });
});
`,
    right: `test.describe('Cart', () => {
  test('shows the empty cart', async ({ page }) => {
    await page.goto('/cart');

    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });
});
`
  },
  {
    rule: 'playwright/no-template-literal-title',
    summary: 'Write titles as plain strings in quotes, without inserted values. Reports and `--grep` need titles that stay the same.',
    wrong: `const PRODUCT = 'Blue mug';

test.describe('Cart', () => {
  test(\`shows \${PRODUCT}\`, async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText(PRODUCT)).toBeVisible();
  });
});
`,
    right: `const PRODUCT = 'Blue mug';

test.describe('Cart', () => {
  test('shows the added product', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText(PRODUCT)).toBeVisible();
  });
});
`,
    note: 'For tests made in a loop, give each item a full title and pass it, such as `test(item.title, ...)`.'
  },
  {
    rule: 'playwright/prefer-ending-with-an-expect',
    summary: 'End every test with an `expect`, so that the result of the last action is checked too.',
    wrong: `test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await expect(page.getByText('Total: €12.00')).toBeVisible();
    await page.getByRole('button', { name: 'Pay' }).click();
  });
});
`,
    right: `test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await expect(page.getByText('Total: €12.00')).toBeVisible();
    await page.getByRole('button', { name: 'Pay' }).click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
`,
    note: 'A call whose name is `expect` and a capital letter, such as `cartPage.expectTotal()`, counts too. The rule does not check that the method really asserts.'
  },
  {
    rule: 'playwright/require-annotation-reason',
    summary: 'Give `test.skip()` and `test.fixme()` a reason as the second argument, so that others know why the test does not run.',
    wrong: `test.describe('Profile', () => {
  test('uploads a photo', async ({ page, browserName }) => {
    test.fixme(browserName === 'webkit');

    await page.getByLabel('Photo').setInputFiles('photo.png');
    await expect(page.getByText('Photo saved')).toBeVisible();
  });
});
`,
    right: `test.describe('Profile', () => {
  test('uploads a photo', async ({ page, browserName }) => {
    test.fixme(browserName === 'webkit', 'The upload stops at 99% in Safari');

    await page.getByLabel('Photo').setInputFiles('photo.png');
    await expect(page.getByText('Photo saved')).toBeVisible();
  });
});
`,
    note: 'The example uses `test.fixme()` because `playwright/no-skipped-test` reports every `test.skip()`, also one with a reason.'
  },
  {
    rule: 'playwright/no-action-timeout',
    summary:
      'Do not pass `timeout` to actions such as `click()` or `fill()`. Set one limit for all actions with `actionTimeout` in `playwright.config.ts`.',
    wrong: `test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click({ timeout: 5000 });
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
`,
    right: `test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
`
  },
  {
    rule: 'playwright/no-magic-timeouts',
    summary: 'Give a timeout a name that says what the test waits for, or set it in `playwright.config.ts`.',
    wrong: `test.describe('Reports', () => {
  test('creates the yearly report', async ({ page }) => {
    await page.getByRole('button', { name: 'Create report' }).click();
    await expect(page.getByText('Report ready')).toBeVisible({
      timeout: 30_000
    });
  });
});
`,
    right: `const REPORT_TIMEOUT = 30_000;

test.describe('Reports', () => {
  test('creates the yearly report', async ({ page }) => {
    await page.getByRole('button', { name: 'Create report' }).click();
    await expect(page.getByText('Report ready')).toBeVisible({
      timeout: REPORT_TIMEOUT
    });
  });
});
`
  }
];
