# Playwright

<!-- Generated file. Edit the examples in shared/rule-docs/src/examples, then run: pnpm exec nx run rule-docs:generate -->

This preset checks Playwright tests: `*.e2e.ts` and `*.e2e.js`.

- [Rules added by lint-suite](#rules-added-by-lint-suite)
- [From eslint-plugin-playwright `flat/recommended`](#from-eslint-plugin-playwright-flatrecommended)

## Rules added by lint-suite

### `playwright/no-action-timeout`

Do not pass `timeout` to actions such as `click()` or `fill()`. Set one limit for all actions with `actionTimeout` in `playwright.config.ts`.

**Error**

**Wrong**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click({ timeout: 5000 });
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
```

**Right**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/no-action-timeout.md)

### `playwright/no-export`

Do not export anything from a test file. Move shared code to a file without tests and import it from there.

**Error**

**Wrong**

`login.e2e.ts`

```ts
import { expect, test } from '@playwright/test';

export const LOGIN_PATH = '/login';

test.describe('Login', () => {
  test('shows the form', async ({ page }) => {
    await page.goto(LOGIN_PATH);
    await expect(page.getByLabel('Password')).toBeVisible();
  });
});
```

**Right**

`login.e2e.ts`

```ts
import { expect, test } from '@playwright/test';

import { LOGIN_PATH } from './login-path';

test.describe('Login', () => {
  test('shows the form', async ({ page }) => {
    await page.goto(LOGIN_PATH);
    await expect(page.getByLabel('Password')).toBeVisible();
  });
});
```

`login-path.ts`

```ts
export const LOGIN_PATH = '/login';
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/no-export.md)

### `playwright/no-magic-timeouts`

Give a timeout a name that says what the test waits for, or set it in `playwright.config.ts`.

**Error**

**Wrong**

```ts
test.describe('Reports', () => {
  test('creates the yearly report', async ({ page }) => {
    await page.getByRole('button', { name: 'Create report' }).click();
    await expect(page.getByText('Report ready')).toBeVisible({
      timeout: 30_000
    });
  });
});
```

**Right**

```ts
const REPORT_TIMEOUT = 30_000;

test.describe('Reports', () => {
  test('creates the yearly report', async ({ page }) => {
    await page.getByRole('button', { name: 'Create report' }).click();
    await expect(page.getByText('Report ready')).toBeVisible({
      timeout: REPORT_TIMEOUT
    });
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/no-magic-timeouts.md)

### `playwright/no-nth-methods`

Find an element by what the user sees, not by its position with `first()`, `last()` or `nth()`. The position changes when the page gets more elements.

**Warning**

**Wrong**

```ts
test.describe('Cart', () => {
  test('removes a product', async ({ page }) => {
    const product = page.getByRole('listitem').nth(1);

    await product.getByRole('button', { name: 'Remove' }).click();
    await expect(page.getByText('Blue mug')).toBeHidden();
  });
});
```

**Right**

```ts
test.describe('Cart', () => {
  test('removes a product', async ({ page }) => {
    const product = page.getByRole('listitem').filter({ hasText: 'Blue mug' });

    await product.getByRole('button', { name: 'Remove' }).click();
    await expect(page.getByText('Blue mug')).toBeHidden();
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/no-nth-methods.md)

### `playwright/no-template-literal-title`

Write titles as plain strings in quotes, without inserted values. Reports and `--grep` need titles that stay the same.

**Error**

**Wrong**

```ts
const PRODUCT = 'Blue mug';

test.describe('Cart', () => {
  test(`shows ${PRODUCT}`, async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText(PRODUCT)).toBeVisible();
  });
});
```

**Right**

```ts
const PRODUCT = 'Blue mug';

test.describe('Cart', () => {
  test('shows the added product', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText(PRODUCT)).toBeVisible();
  });
});
```

For tests made in a loop, give each item a full title and pass it, such as `test(item.title, ...)`.

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/no-template-literal-title.md)

### `playwright/no-test-return-statement`

Do not return a value from a test. Use `await` for the last assertion.

**Error**

**Wrong**

```ts
test.describe('Cart', () => {
  test('shows the empty cart', async ({ page }) => {
    await page.goto('/cart');

    return expect(page.getByText('Your cart is empty')).toBeVisible();
  });
});
```

**Right**

```ts
test.describe('Cart', () => {
  test('shows the empty cart', async ({ page }) => {
    await page.goto('/cart');

    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/no-test-return-statement.md)

### `playwright/prefer-comparison-matcher`

Compare numbers with a matcher such as `toBeGreaterThan()` or `toBeLessThan()`. A failed test then shows the number, not only `false`.

**Error**

**Wrong**

```ts
test.describe('Orders API', () => {
  test('has open orders', async ({ request }) => {
    const response = await request.get('/api/orders');
    const { total } = await response.json();

    expect(total > 0).toBe(true);
  });
});
```

**Right**

```ts
test.describe('Orders API', () => {
  test('has open orders', async ({ request }) => {
    const response = await request.get('/api/orders');
    const { total } = await response.json();

    expect(total).toBeGreaterThan(0);
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/prefer-comparison-matcher.md)

### `playwright/prefer-ending-with-an-expect`

End every test with an `expect`, so that the result of the last action is checked too.

**Error**

**Options**

```json
[
  {
    "assertFunctionPatterns": [
      "^expect[A-Z]"
    ]
  }
]
```

**Wrong**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await expect(page.getByText('Total: €12.00')).toBeVisible();
    await page.getByRole('button', { name: 'Pay' }).click();
  });
});
```

**Right**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await expect(page.getByText('Total: €12.00')).toBeVisible();
    await page.getByRole('button', { name: 'Pay' }).click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
```

A call whose name is `expect` and a capital letter, such as `cartPage.expectTotal()`, counts too. The rule does not check that the method really asserts.

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/prefer-ending-with-an-expect.md)

### `playwright/prefer-native-locators`

Use the locator method made for the attribute, such as `getByTestId()`, `getByRole()` or `getByLabel()`, instead of an attribute selector in `locator()`.

**Error**

**Wrong**

```ts
test.describe('Cart', () => {
  test('shows the total', async ({ page }) => {
    const total = page.locator('[data-testid="cart-total"]');

    await expect(total).toHaveText('€12.00');
  });
});
```

**Right**

```ts
test.describe('Cart', () => {
  test('shows the total', async ({ page }) => {
    const total = page.getByTestId('cart-total');

    await expect(total).toHaveText('€12.00');
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/prefer-native-locators.md)

### `playwright/prefer-to-be`

Compare numbers, strings and booleans with `toBe()`. For `null`, `undefined` and `NaN` use `toBeNull()`, `toBeUndefined()` and `toBeNaN()`.

**Error**

**Wrong**

```ts
test.describe('Orders API', () => {
  test('lists the orders', async ({ request }) => {
    const response = await request.get('/api/orders');

    expect(response.status()).toEqual(200);
  });
});
```

**Right**

```ts
test.describe('Orders API', () => {
  test('lists the orders', async ({ request }) => {
    const response = await request.get('/api/orders');

    expect(response.status()).toBe(200);
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/prefer-to-be.md)

### `playwright/require-annotation-reason`

Give `test.skip()` and `test.fixme()` a reason as the second argument, so that others know why the test does not run.

**Error**

**Wrong**

```ts
test.describe('Profile', () => {
  test('uploads a photo', async ({ page, browserName }) => {
    test.fixme(browserName === 'webkit');

    await page.getByLabel('Photo').setInputFiles('photo.png');
    await expect(page.getByText('Photo saved')).toBeVisible();
  });
});
```

**Right**

```ts
test.describe('Profile', () => {
  test('uploads a photo', async ({ page, browserName }) => {
    test.fixme(browserName === 'webkit', 'The upload stops at 99% in Safari');

    await page.getByLabel('Photo').setInputFiles('photo.png');
    await expect(page.getByText('Photo saved')).toBeVisible();
  });
});
```

The example uses `test.fixme()` because `playwright/no-skipped-test` reports every `test.skip()`, also one with a reason.

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/require-annotation-reason.md)

### `playwright/require-top-level-describe`

Put every test and hook inside a `test.describe` block.

**Warning**

**Wrong**

```ts
test('shows the empty cart', async ({ page }) => {
  await page.goto('/cart');
  await expect(page.getByText('Your cart is empty')).toBeVisible();
});
```

**Right**

```ts
test.describe('Cart', () => {
  test('shows the empty cart', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/require-top-level-describe.md)

## From eslint-plugin-playwright `flat/recommended`

### `playwright/consistent-spacing-between-blocks`

Put an empty line between tests, hooks, steps and `test.describe` blocks, and between them and other code.

**Warning**

**Wrong**

```ts
test.describe('Cart', () => {
  test('shows the empty cart', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });
  test('shows the total', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByTestId('total')).toHaveText('€12.00');
  });
});
```

**Right**

```ts
test.describe('Cart', () => {
  test('shows the empty cart', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });

  test('shows the total', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByTestId('total')).toHaveText('€12.00');
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/consistent-spacing-between-blocks.md)

### `playwright/expect-expect`

Check a result with `expect` in every test. A test without it passes as long as no action fails.

**Warning**

**Options**

```json
[
  {
    "assertFunctionPatterns": [
      "^expect[A-Z]"
    ]
  }
]
```

**Wrong**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
  });
});
```

**Right**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
```

A call whose name is `expect` and a capital letter, such as `cartPage.expectTotal()`, counts too. The rule does not check that the method really asserts.

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/expect-expect.md)

### `playwright/max-nested-describe`

Do not nest `test.describe` blocks more than five levels deep. Join levels into one title.

**Warning**

**Wrong**

```ts
test.describe('Shop', () => {
  test.describe('Cart', () => {
    test.describe('Member', () => {
      test.describe('Voucher', () => {
        test.describe('Expired', () => {
          test.describe('Mobile', () => {
            test('shows an error', async ({ page }) => {
              await page.getByLabel('Voucher').fill('SUMMER');
              await expect(page.getByRole('alert')).toBeVisible();
            });
          });
        });
      });
    });
  });
});
```

**Right**

```ts
test.describe('Shop cart', () => {
  test.describe('Member with an expired voucher on mobile', () => {
    test('shows an error', async ({ page }) => {
      await page.getByLabel('Voucher').fill('SUMMER');
      await expect(page.getByRole('alert')).toBeVisible();
    });
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/max-nested-describe.md)

### `playwright/missing-playwright-await`

Put `await` before assertions on the page, `test.step()` and `page.waitFor...()` calls. Without it the test goes on before they finish and can miss a failure.

**Error**

**Wrong**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
    expect(page.getByText('Thank you')).toBeVisible();
  });
});
```

**Right**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/missing-playwright-await.md)

### `playwright/no-conditional-expect`

Do not put `expect` inside an `if`, a `catch` or another condition. If the condition is false, nothing is checked and the test still passes.

**Warning**

**Wrong**

```ts
test.describe('Checkout', () => {
  test('declines an expired card', async ({ page }) => {
    const alert = page.getByRole('alert');

    await page.getByRole('button', { name: 'Pay' }).click();

    if (await alert.isVisible()) {
      await expect(alert).toHaveText('Card declined');
    }
  });
});
```

**Right**

```ts
test.describe('Checkout', () => {
  test('declines an expired card', async ({ page }) => {
    const alert = page.getByRole('alert');

    await page.getByRole('button', { name: 'Pay' }).click();

    await expect(alert).toHaveText('Card declined');
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/no-conditional-expect.md)

### `playwright/no-conditional-in-test`

Do not use `if`, `switch`, `&&` or `? :` in a test. Make the test take the same path each time, or write one test per case.

**Warning**

**Wrong**

```ts
test.describe('Checkout', () => {
  test('pays as a guest', async ({ page }) => {
    const guest = page.getByRole('button', { name: 'Continue as guest' });

    if (await guest.isVisible()) {
      await guest.click();
    }

    await page.getByRole('button', { name: 'Pay' }).click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
```

**Right**

```ts
test.describe('Checkout', () => {
  test('pays as a guest', async ({ page }) => {
    const guest = page.getByRole('button', { name: 'Continue as guest' });

    await guest.click();
    await page.getByRole('button', { name: 'Pay' }).click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
```

Here the shop always shows this button to a visitor who is not logged in, so the test can click it without a check.

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/no-conditional-in-test.md)

### `playwright/no-duplicate-hooks`

Use each hook, such as `test.beforeEach`, only once in a `test.describe` block. Put the code of both into one.

**Warning**

**Wrong**

```ts
test.describe('Cart', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/cart');
  });

  test.beforeEach(async ({ page }) => {
    await page.getByRole('button', { name: 'Empty cart' }).click();
  });

  test('shows the empty cart', async ({ page }) => {
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });
});
```

**Right**

```ts
test.describe('Cart', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/cart');
    await page.getByRole('button', { name: 'Empty cart' }).click();
  });

  test('shows the empty cart', async ({ page }) => {
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/no-duplicate-hooks.md)

### `playwright/no-duplicate-slow`

Call `test.slow()` only once for a test. Every call makes the time limit three times longer again.

**Warning**

**Wrong**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    test.slow();

    await page.getByRole('button', { name: 'Pay' }).click();

    test.slow();

    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
```

**Right**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    test.slow();

    await page.getByRole('button', { name: 'Pay' }).click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/no-duplicate-slow.md)

### `playwright/no-element-handle`

Use `page.locator()` instead of `page.$()` and `page.$$()`. A locator waits for the element and finds it again when the page changes.

**Warning**

**Wrong**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    const button = await page.$('.pay-button');

    await button?.click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
```

**Right**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    const button = page.locator('.pay-button');

    await button.click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/no-element-handle.md)

### `playwright/no-eval`

Use `locator.evaluate()` instead of `page.$eval()`, and `locator.evaluateAll()` instead of `page.$$eval()`. A locator waits for the element.

**Warning**

**Wrong**

```ts
test.describe('Banner', () => {
  test('fits on a phone', async ({ page }) => {
    const width = await page.$eval('.banner', (banner) => banner.scrollWidth);

    expect(width).toBeLessThanOrEqual(390);
  });
});
```

**Right**

```ts
test.describe('Banner', () => {
  test('fits on a phone', async ({ page }) => {
    const width = await page
      .locator('.banner')
      .evaluate((banner) => banner.scrollWidth);

    expect(width).toBeLessThanOrEqual(390);
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/no-eval.md)

### `playwright/no-focused-test`

Remove `.only` before you commit. With it, Playwright runs only the tests marked with it and leaves out the others.

**Error**

**Wrong**

```ts
test.describe('Cart', () => {
  test.only('shows the empty cart', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });
});
```

**Right**

```ts
test.describe('Cart', () => {
  test('shows the empty cart', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/no-focused-test.md)

### `playwright/no-force-option`

Do not use `{ force: true }`. It also clicks elements that a user cannot reach. Remove what blocks the element first.

**Warning**

**Wrong**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click({ force: true });
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
```

**Right**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Accept cookies' }).click();
    await page.getByRole('button', { name: 'Pay' }).click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
```

Here a cookie banner covers the button, so the test closes the banner first, as a user would.

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/no-force-option.md)

### `playwright/no-identical-title`

Give each test and each `test.describe` block in the same block its own title, so that a report shows which one failed.

**Warning**

**Wrong**

```ts
test.describe('Cart', () => {
  test('shows the cart', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });

  test('shows the cart', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByTestId('total')).toHaveText('€12.00');
  });
});
```

**Right**

```ts
test.describe('Cart', () => {
  test('shows the empty cart', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });

  test('shows the total', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByTestId('total')).toHaveText('€12.00');
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/no-identical-title.md)

### `playwright/no-nested-step`

Do not put a `test.step()` inside another one. Write the steps one after the other.

**Warning**

**Wrong**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await test.step('pay', async () => {
      await page.getByRole('button', { name: 'Pay' }).click();

      await test.step('see the receipt', async () => {
        await expect(page.getByText('Thank you')).toBeVisible();
      });
    });
  });
});
```

**Right**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await test.step('pay', async () => {
      await page.getByRole('button', { name: 'Pay' }).click();
    });

    await test.step('see the receipt', async () => {
      await expect(page.getByText('Thank you')).toBeVisible();
    });
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/no-nested-step.md)

### `playwright/no-networkidle`

Do not wait for `networkidle`. A page can keep sending requests or be idle before it is ready. Wait for what the user sees with an assertion.

**Error**

**Wrong**

```ts
test.describe('Orders', () => {
  test('lists the orders', async ({ page }) => {
    await page.goto('/orders', { waitUntil: 'networkidle' });
    await expect(page.getByRole('listitem')).toHaveCount(3);
  });
});
```

**Right**

```ts
test.describe('Orders', () => {
  test('lists the orders', async ({ page }) => {
    await page.goto('/orders');
    await expect(page.getByRole('listitem')).toHaveCount(3);
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/no-networkidle.md)

### `playwright/no-page-pause`

Remove `page.pause()` when you finish debugging. It stops the test until someone continues it by hand.

**Warning**

**Wrong**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.pause();
    await page.getByRole('button', { name: 'Pay' }).click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
```

**Right**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/no-page-pause.md)

### `playwright/no-skipped-test`

Do not leave `.skip` in the code. Repair the test and run it again, or delete it.

**Warning**

**Wrong**

```ts
test.describe('Cart', () => {
  test.skip('shows the total', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByTestId('total')).toHaveText('€10.00');
  });
});
```

**Right**

```ts
test.describe('Cart', () => {
  test('shows the total', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByTestId('total')).toHaveText('€12.00');
  });
});
```

Here the test was skipped because the price had changed. The rule also reports a skip with a condition, such as `test.skip(isMobile, 'No hover on phones')`.

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/no-skipped-test.md)

### `playwright/no-standalone-expect`

Put every `expect` inside a test. Directly in a `test.describe` block it runs while Playwright loads the file, and belongs to no test.

**Error**

**Wrong**

```ts
test.describe('Shop settings', () => {
  expect(process.env['SHOP_URL']).toBeDefined();
});
```

**Right**

```ts
test.describe('Shop settings', () => {
  test('have a shop address', () => {
    expect(process.env['SHOP_URL']).toBeDefined();
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/no-standalone-expect.md)

### `playwright/no-unnecessary-assertions`

Check what the page shows, for example with `toBeVisible()`. A locator is always an object, so `toBeTruthy()` or `toBeDefined()` passes even if the element is missing.

**Error**

**Wrong**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
    expect(page.getByText('Thank you')).toBeTruthy();
  });
});
```

**Right**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/no-unnecessary-assertions.md)

### `playwright/no-unsafe-references`

Pass variables to `page.evaluate()` and `page.addInitScript()` as the second argument. The function runs in the browser and cannot see the variables of the test.

**Error**

**Wrong**

```ts
test.describe('Settings', () => {
  test('uses the saved theme', async ({ page }) => {
    const theme = 'dark';

    await page.addInitScript(() => localStorage.setItem('theme', theme));
    await page.goto('/settings');
    await expect(page.getByLabel('Dark theme')).toBeChecked();
  });
});
```

**Right**

```ts
test.describe('Settings', () => {
  test('uses the saved theme', async ({ page }) => {
    const theme = 'dark';

    await page.addInitScript(
      (value) => localStorage.setItem('theme', value),
      theme
    );
    await page.goto('/settings');
    await expect(page.getByLabel('Dark theme')).toBeChecked();
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/no-unsafe-references.md)

### `playwright/no-unused-locators`

Use every locator for an action or an assertion. A locator alone does nothing.

**Error**

**Wrong**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
    page.getByText('Thank you');
  });
});
```

**Right**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/no-unused-locators.md)

### `playwright/no-useless-await`

Remove `await` before calls that do not return a promise, such as `page.getByRole()`, `page.url()` or `expect(status).toBe(200)`.

**Warning**

**Wrong**

```ts
test.describe('Orders API', () => {
  test('lists the orders', async ({ request }) => {
    const response = await request.get('/api/orders');

    await expect(response.status()).toBe(200);
  });
});
```

**Right**

```ts
test.describe('Orders API', () => {
  test('lists the orders', async ({ request }) => {
    const response = await request.get('/api/orders');

    expect(response.status()).toBe(200);
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/no-useless-await.md)

### `playwright/no-useless-not`

Use the opposite matcher instead of `not`: `toBeHidden()` for `not.toBeVisible()`, and `toBeDisabled()` for `not.toBeEnabled()`.

**Warning**

**Wrong**

```ts
test.describe('Cart', () => {
  test('closes the cart', async ({ page }) => {
    await page.getByRole('button', { name: 'Close' }).click();
    await expect(page.getByRole('dialog')).not.toBeVisible();
  });
});
```

**Right**

```ts
test.describe('Cart', () => {
  test('closes the cart', async ({ page }) => {
    await page.getByRole('button', { name: 'Close' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/no-useless-not.md)

### `playwright/no-wait-for-navigation`

Use `page.waitForURL()` instead of `page.waitForNavigation()`, which can miss a page change that happens too early.

**Error**

**Wrong**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
    await page.waitForNavigation();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
```

**Right**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
    await page.waitForURL('/receipt');
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/no-wait-for-navigation.md)

### `playwright/no-wait-for-selector`

Remove `page.waitForSelector()`. Actions and assertions on a locator already wait for the element.

**Warning**

**Wrong**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.waitForSelector('.pay-button');
    await page.locator('.pay-button').click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
```

**Right**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.locator('.pay-button').click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/no-wait-for-selector.md)

### `playwright/no-wait-for-timeout`

Do not wait for a fixed time. Remove `page.waitForTimeout()` and wait for a result on the page with an assertion.

**Warning**

**Wrong**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
    await page.waitForTimeout(3000);
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
```

**Right**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
```

`toBeVisible()` tries again until the text appears or the time limit of `expect` is over.

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/no-wait-for-timeout.md)

### `playwright/prefer-hooks-in-order`

Write hooks in the order in which they run: `beforeAll`, `beforeEach`, `afterEach`, `afterAll`.

**Warning**

**Wrong**

```ts
test.describe('Cart', () => {
  test.afterEach(async ({ request }) => {
    await request.delete('/api/cart');
  });

  test.beforeEach(async ({ page }) => {
    await page.goto('/cart');
  });

  test('shows the empty cart', async ({ page }) => {
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });
});
```

**Right**

```ts
test.describe('Cart', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/cart');
  });

  test.afterEach(async ({ request }) => {
    await request.delete('/api/cart');
  });

  test('shows the empty cart', async ({ page }) => {
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/prefer-hooks-in-order.md)

### `playwright/prefer-hooks-on-top`

Write hooks above the tests of the same block. A hook also runs for the tests above it, which is easy to miss.

**Error**

**Wrong**

```ts
test.describe('Cart', () => {
  test('shows the empty cart', async ({ page }) => {
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });

  test.beforeEach(async ({ page }) => {
    await page.goto('/cart');
  });
});
```

**Right**

```ts
test.describe('Cart', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/cart');
  });

  test('shows the empty cart', async ({ page }) => {
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/prefer-hooks-on-top.md)

### `playwright/prefer-locator`

Find the element with a locator and call the action on it, instead of passing a selector to `page.click()` or `page.fill()`.

**Error**

**Wrong**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.click('.pay-button');
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
```

**Right**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.locator('.pay-button').click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/prefer-locator.md)

### `playwright/prefer-to-have-count`

Use `toHaveCount()` to check the number of elements. It waits until the number is right, while `count()` reads it only once.

**Error**

**Wrong**

```ts
test.describe('Orders', () => {
  test('lists the orders', async ({ page }) => {
    await page.goto('/orders');
    expect(await page.getByRole('listitem').count()).toBe(3);
  });
});
```

**Right**

```ts
test.describe('Orders', () => {
  test('lists the orders', async ({ page }) => {
    await page.goto('/orders');
    await expect(page.getByRole('listitem')).toHaveCount(3);
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/prefer-to-have-count.md)

### `playwright/prefer-to-have-length`

Use `toHaveLength()` to check the length of a list. A failed test then shows the list, not only a number.

**Error**

**Wrong**

```ts
test.describe('Orders API', () => {
  test('lists the orders', async ({ request }) => {
    const response = await request.get('/api/orders');
    const orders = await response.json();

    expect(orders.length).toBe(3);
  });
});
```

**Right**

```ts
test.describe('Orders API', () => {
  test('lists the orders', async ({ request }) => {
    const response = await request.get('/api/orders');
    const orders = await response.json();

    expect(orders).toHaveLength(3);
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/prefer-to-have-length.md)

### `playwright/prefer-web-first-assertions`

Give the locator itself to `expect` and use a matcher such as `toBeVisible()` or `toHaveText()`. It waits for the result, while `isVisible()` or `textContent()` reads the page only once.

**Error**

**Wrong**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
    expect(await page.getByText('Thank you').isVisible()).toBe(true);
  });
});
```

**Right**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/prefer-web-first-assertions.md)

### `playwright/valid-describe-callback`

Give `test.describe` a plain function: not `async`, without parameters and without a `return`. Put code that needs `await` in a hook or a test.

**Error**

**Wrong**

```ts
test.describe('Cart', async () => {
  test('shows the empty cart', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });
});
```

**Right**

```ts
test.describe('Cart', () => {
  test('shows the empty cart', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/valid-describe-callback.md)

### `playwright/valid-expect`

Give `expect` one value and call a matcher on it. Without the `()` after the matcher nothing is checked.

**Error**

**Wrong**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
    await expect(page.getByText('Thank you')).toBeVisible;
  });
});
```

**Right**

```ts
test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
```

A second argument is allowed when it is a message: `expect(total, 'total with tax').toBe(12)`.

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/valid-expect.md)

### `playwright/valid-expect-in-promise`

Use `await` for a promise that has an `expect` in its `then()`. Otherwise the test can end before the check runs.

**Error**

**Wrong**

```ts
test.describe('Shop server', () => {
  test('is running', async () => {
    fetch('http://localhost:4200/health').then((response) => {
      expect(response.status).toBe(200);
    });
  });
});
```

**Right**

```ts
test.describe('Shop server', () => {
  test('is running', async () => {
    const response = await fetch('http://localhost:4200/health');

    expect(response.status).toBe(200);
  });
});
```

The rule misses this mistake in tests with exactly one parameter, such as `async ({ page }) =>`.

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/valid-expect-in-promise.md)

### `playwright/valid-test-tags`

Start every tag with `@`, and write tags as a string or a list of strings.

**Error**

**Wrong**

```ts
test.describe('Cart', () => {
  test('shows the empty cart', { tag: 'smoke' }, async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });
});
```

**Right**

```ts
test.describe('Cart', () => {
  test('shows the empty cart', { tag: '@smoke' }, async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/valid-test-tags.md)

### `playwright/valid-title`

Write titles as text that is not empty, has no space at the start or end, and does not begin with the word `test` or `describe`.

**Error**

**Wrong**

```ts
test.describe('Cart', () => {
  test('test shows the empty cart', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });
});
```

**Right**

```ts
test.describe('Cart', () => {
  test('shows the empty cart', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });
});
```

[Rule documentation](https://github.com/mskelton/eslint-plugin-playwright/tree/main/docs/rules/valid-title.md)
