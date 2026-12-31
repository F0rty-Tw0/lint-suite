import type { RuleExample } from '../../common/rule-docs.type.ts';

export const PLAYWRIGHT_RECOMMENDED_EXAMPLES: RuleExample[] = [
  {
    rule: 'playwright/consistent-spacing-between-blocks',
    summary: 'Put an empty line between tests, hooks, steps and `test.describe` blocks, and between them and other code.',
    wrong: `test.describe('Cart', () => {
  test('shows the empty cart', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });
  test('shows the total', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByTestId('total')).toHaveText('€12.00');
  });
});
`,
    right: `test.describe('Cart', () => {
  test('shows the empty cart', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });

  test('shows the total', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByTestId('total')).toHaveText('€12.00');
  });
});
`
  },
  {
    rule: 'playwright/expect-expect',
    summary: 'Check a result with `expect` in every test. A test without it passes as long as no action fails.',
    wrong: `test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
  });
});
`,
    right: `test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
`,
    note: 'A call whose name is `expect` and a capital letter, such as `cartPage.expectTotal()`, counts too. The rule does not check that the method really asserts.'
  },
  {
    rule: 'playwright/max-nested-describe',
    summary: 'Do not nest `test.describe` blocks more than five levels deep. Join levels into one title.',
    wrong: `test.describe('Shop', () => {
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
`,
    right: `test.describe('Shop cart', () => {
  test.describe('Member with an expired voucher on mobile', () => {
    test('shows an error', async ({ page }) => {
      await page.getByLabel('Voucher').fill('SUMMER');
      await expect(page.getByRole('alert')).toBeVisible();
    });
  });
});
`
  },
  {
    rule: 'playwright/missing-playwright-await',
    summary:
      'Put `await` before assertions on the page, `test.step()` and `page.waitFor...()` calls. Without it the test goes on before they finish and can miss a failure.',
    wrong: `test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
    expect(page.getByText('Thank you')).toBeVisible();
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
    rule: 'playwright/no-conditional-expect',
    summary:
      'Do not put `expect` inside an `if`, a `catch` or another condition. If the condition is false, nothing is checked and the test still passes.',
    wrong: `test.describe('Checkout', () => {
  test('declines an expired card', async ({ page }) => {
    const alert = page.getByRole('alert');

    await page.getByRole('button', { name: 'Pay' }).click();

    if (await alert.isVisible()) {
      await expect(alert).toHaveText('Card declined');
    }
  });
});
`,
    right: `test.describe('Checkout', () => {
  test('declines an expired card', async ({ page }) => {
    const alert = page.getByRole('alert');

    await page.getByRole('button', { name: 'Pay' }).click();

    await expect(alert).toHaveText('Card declined');
  });
});
`
  },
  {
    rule: 'playwright/no-conditional-in-test',
    summary:
      'Do not use `if`, `switch`, `&&` or `? :` in a test. Make the test take the same path each time, or write one test per case.',
    wrong: `test.describe('Checkout', () => {
  test('pays as a guest', async ({ page }) => {
    const guest = page.getByRole('button', { name: 'Continue as guest' });

    if (await guest.isVisible()) {
      await guest.click();
    }

    await page.getByRole('button', { name: 'Pay' }).click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
`,
    right: `test.describe('Checkout', () => {
  test('pays as a guest', async ({ page }) => {
    const guest = page.getByRole('button', { name: 'Continue as guest' });

    await guest.click();
    await page.getByRole('button', { name: 'Pay' }).click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
`,
    note: 'Here the shop always shows this button to a visitor who is not logged in, so the test can click it without a check.'
  },
  {
    rule: 'playwright/no-duplicate-hooks',
    summary: 'Use each hook, such as `test.beforeEach`, only once in a `test.describe` block. Put the code of both into one.',
    wrong: `test.describe('Cart', () => {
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
`,
    right: `test.describe('Cart', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/cart');
    await page.getByRole('button', { name: 'Empty cart' }).click();
  });

  test('shows the empty cart', async ({ page }) => {
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });
});
`
  },
  {
    rule: 'playwright/no-duplicate-slow',
    summary: 'Call `test.slow()` only once for a test. Every call makes the time limit three times longer again.',
    wrong: `test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    test.slow();

    await page.getByRole('button', { name: 'Pay' }).click();

    test.slow();

    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
`,
    right: `test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    test.slow();

    await page.getByRole('button', { name: 'Pay' }).click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
`
  },
  {
    rule: 'playwright/no-element-handle',
    summary:
      'Use `page.locator()` instead of `page.$()` and `page.$$()`. A locator waits for the element and finds it again when the page changes.',
    wrong: `test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    const button = await page.$('.pay-button');

    await button?.click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
`,
    right: `test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    const button = page.locator('.pay-button');

    await button.click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
`
  },
  {
    rule: 'playwright/no-eval',
    summary:
      'Use `locator.evaluate()` instead of `page.$eval()`, and `locator.evaluateAll()` instead of `page.$$eval()`. A locator waits for the element.',
    wrong: `test.describe('Banner', () => {
  test('fits on a phone', async ({ page }) => {
    const width = await page.$eval('.banner', (banner) => banner.scrollWidth);

    expect(width).toBeLessThanOrEqual(390);
  });
});
`,
    right: `test.describe('Banner', () => {
  test('fits on a phone', async ({ page }) => {
    const width = await page
      .locator('.banner')
      .evaluate((banner) => banner.scrollWidth);

    expect(width).toBeLessThanOrEqual(390);
  });
});
`
  },
  {
    rule: 'playwright/no-focused-test',
    summary: 'Remove `.only` before you commit. With it, Playwright runs only the tests marked with it and leaves out the others.',
    wrong: `test.describe('Cart', () => {
  test.only('shows the empty cart', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText('Your cart is empty')).toBeVisible();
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
    rule: 'playwright/no-force-option',
    summary: 'Do not use `{ force: true }`. It also clicks elements that a user cannot reach. Remove what blocks the element first.',
    wrong: `test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click({ force: true });
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
`,
    right: `test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Accept cookies' }).click();
    await page.getByRole('button', { name: 'Pay' }).click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
`,
    note: 'Here a cookie banner covers the button, so the test closes the banner first, as a user would.'
  },
  {
    rule: 'playwright/no-identical-title',
    summary: 'Give each test and each `test.describe` block in the same block its own title, so that a report shows which one failed.',
    wrong: `test.describe('Cart', () => {
  test('shows the cart', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });

  test('shows the cart', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByTestId('total')).toHaveText('€12.00');
  });
});
`,
    right: `test.describe('Cart', () => {
  test('shows the empty cart', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });

  test('shows the total', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByTestId('total')).toHaveText('€12.00');
  });
});
`
  },
  {
    rule: 'playwright/no-nested-step',
    summary: 'Do not put a `test.step()` inside another one. Write the steps one after the other.',
    wrong: `test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await test.step('pay', async () => {
      await page.getByRole('button', { name: 'Pay' }).click();

      await test.step('see the receipt', async () => {
        await expect(page.getByText('Thank you')).toBeVisible();
      });
    });
  });
});
`,
    right: `test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await test.step('pay', async () => {
      await page.getByRole('button', { name: 'Pay' }).click();
    });

    await test.step('see the receipt', async () => {
      await expect(page.getByText('Thank you')).toBeVisible();
    });
  });
});
`
  },
  {
    rule: 'playwright/no-networkidle',
    summary:
      'Do not wait for `networkidle`. A page can keep sending requests or be idle before it is ready. Wait for what the user sees with an assertion.',
    wrong: `test.describe('Orders', () => {
  test('lists the orders', async ({ page }) => {
    await page.goto('/orders', { waitUntil: 'networkidle' });
    await expect(page.getByRole('listitem')).toHaveCount(3);
  });
});
`,
    right: `test.describe('Orders', () => {
  test('lists the orders', async ({ page }) => {
    await page.goto('/orders');
    await expect(page.getByRole('listitem')).toHaveCount(3);
  });
});
`
  },
  {
    rule: 'playwright/no-page-pause',
    summary: 'Remove `page.pause()` when you finish debugging. It stops the test until someone continues it by hand.',
    wrong: `test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.pause();
    await page.getByRole('button', { name: 'Pay' }).click();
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
    rule: 'playwright/no-skipped-test',
    summary: 'Do not leave `.skip` in the code. Repair the test and run it again, or delete it.',
    wrong: `test.describe('Cart', () => {
  test.skip('shows the total', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByTestId('total')).toHaveText('€10.00');
  });
});
`,
    right: `test.describe('Cart', () => {
  test('shows the total', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByTestId('total')).toHaveText('€12.00');
  });
});
`,
    note: "Here the test was skipped because the price had changed. The rule also reports a skip with a condition, such as `test.skip(isMobile, 'No hover on phones')`."
  },
  {
    rule: 'playwright/no-standalone-expect',
    summary:
      'Put every `expect` inside a test. Directly in a `test.describe` block it runs while Playwright loads the file, and belongs to no test.',
    wrong: `test.describe('Shop settings', () => {
  expect(process.env['SHOP_URL']).toBeDefined();
});
`,
    right: `test.describe('Shop settings', () => {
  test('have a shop address', () => {
    expect(process.env['SHOP_URL']).toBeDefined();
  });
});
`
  },
  {
    rule: 'playwright/no-unnecessary-assertions',
    summary:
      'Check what the page shows, for example with `toBeVisible()`. A locator is always an object, so `toBeTruthy()` or `toBeDefined()` passes even if the element is missing.',
    wrong: `test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
    expect(page.getByText('Thank you')).toBeTruthy();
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
    rule: 'playwright/no-unsafe-references',
    summary:
      'Pass variables to `page.evaluate()` and `page.addInitScript()` as the second argument. The function runs in the browser and cannot see the variables of the test.',
    wrong: `test.describe('Settings', () => {
  test('uses the saved theme', async ({ page }) => {
    const theme = 'dark';

    await page.addInitScript(() => localStorage.setItem('theme', theme));
    await page.goto('/settings');
    await expect(page.getByLabel('Dark theme')).toBeChecked();
  });
});
`,
    right: `test.describe('Settings', () => {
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
`
  },
  {
    rule: 'playwright/no-unused-locators',
    summary: 'Use every locator for an action or an assertion. A locator alone does nothing.',
    wrong: `test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
    page.getByText('Thank you');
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
    rule: 'playwright/no-useless-await',
    summary:
      'Remove `await` before calls that do not return a promise, such as `page.getByRole()`, `page.url()` or `expect(status).toBe(200)`.',
    wrong: `test.describe('Orders API', () => {
  test('lists the orders', async ({ request }) => {
    const response = await request.get('/api/orders');

    await expect(response.status()).toBe(200);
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
    rule: 'playwright/no-useless-not',
    summary:
      'Use the opposite matcher instead of `not`: `toBeHidden()` for `not.toBeVisible()`, and `toBeDisabled()` for `not.toBeEnabled()`.',
    wrong: `test.describe('Cart', () => {
  test('closes the cart', async ({ page }) => {
    await page.getByRole('button', { name: 'Close' }).click();
    await expect(page.getByRole('dialog')).not.toBeVisible();
  });
});
`,
    right: `test.describe('Cart', () => {
  test('closes the cart', async ({ page }) => {
    await page.getByRole('button', { name: 'Close' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
  });
});
`
  },
  {
    rule: 'playwright/no-wait-for-navigation',
    summary: 'Use `page.waitForURL()` instead of `page.waitForNavigation()`, which can miss a page change that happens too early.',
    wrong: `test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
    await page.waitForNavigation();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
`,
    right: `test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
    await page.waitForURL('/receipt');
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
`
  },
  {
    rule: 'playwright/no-wait-for-selector',
    summary: 'Remove `page.waitForSelector()`. Actions and assertions on a locator already wait for the element.',
    wrong: `test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.waitForSelector('.pay-button');
    await page.locator('.pay-button').click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
`,
    right: `test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.locator('.pay-button').click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
`
  },
  {
    rule: 'playwright/no-wait-for-timeout',
    summary: 'Do not wait for a fixed time. Remove `page.waitForTimeout()` and wait for a result on the page with an assertion.',
    wrong: `test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
    await page.waitForTimeout(3000);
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
`,
    note: '`toBeVisible()` tries again until the text appears or the time limit of `expect` is over.'
  },
  {
    rule: 'playwright/prefer-hooks-in-order',
    summary: 'Write hooks in the order in which they run: `beforeAll`, `beforeEach`, `afterEach`, `afterAll`.',
    wrong: `test.describe('Cart', () => {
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
`,
    right: `test.describe('Cart', () => {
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
`
  },
  {
    rule: 'playwright/prefer-hooks-on-top',
    summary: 'Write hooks above the tests of the same block. A hook also runs for the tests above it, which is easy to miss.',
    wrong: `test.describe('Cart', () => {
  test('shows the empty cart', async ({ page }) => {
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });

  test.beforeEach(async ({ page }) => {
    await page.goto('/cart');
  });
});
`,
    right: `test.describe('Cart', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/cart');
  });

  test('shows the empty cart', async ({ page }) => {
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });
});
`
  },
  {
    rule: 'playwright/prefer-locator',
    summary:
      'Find the element with a locator and call the action on it, instead of passing a selector to `page.click()` or `page.fill()`.',
    wrong: `test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.click('.pay-button');
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
`,
    right: `test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.locator('.pay-button').click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
`
  },
  {
    rule: 'playwright/prefer-to-have-count',
    summary:
      'Use `toHaveCount()` to check the number of elements. It waits until the number is right, while `count()` reads it only once.',
    wrong: `test.describe('Orders', () => {
  test('lists the orders', async ({ page }) => {
    await page.goto('/orders');
    expect(await page.getByRole('listitem').count()).toBe(3);
  });
});
`,
    right: `test.describe('Orders', () => {
  test('lists the orders', async ({ page }) => {
    await page.goto('/orders');
    await expect(page.getByRole('listitem')).toHaveCount(3);
  });
});
`
  },
  {
    rule: 'playwright/prefer-to-have-length',
    summary: 'Use `toHaveLength()` to check the length of a list. A failed test then shows the list, not only a number.',
    wrong: `test.describe('Orders API', () => {
  test('lists the orders', async ({ request }) => {
    const response = await request.get('/api/orders');
    const orders = await response.json();

    expect(orders.length).toBe(3);
  });
});
`,
    right: `test.describe('Orders API', () => {
  test('lists the orders', async ({ request }) => {
    const response = await request.get('/api/orders');
    const orders = await response.json();

    expect(orders).toHaveLength(3);
  });
});
`
  },
  {
    rule: 'playwright/prefer-web-first-assertions',
    summary:
      'Give the locator itself to `expect` and use a matcher such as `toBeVisible()` or `toHaveText()`. It waits for the result, while `isVisible()` or `textContent()` reads the page only once.',
    wrong: `test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
    expect(await page.getByText('Thank you').isVisible()).toBe(true);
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
    rule: 'playwright/valid-describe-callback',
    summary:
      'Give `test.describe` a plain function: not `async`, without parameters and without a `return`. Put code that needs `await` in a hook or a test.',
    wrong: `test.describe('Cart', async () => {
  test('shows the empty cart', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText('Your cart is empty')).toBeVisible();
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
    rule: 'playwright/valid-expect',
    summary: 'Give `expect` one value and call a matcher on it. Without the `()` after the matcher nothing is checked.',
    wrong: `test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
    await expect(page.getByText('Thank you')).toBeVisible;
  });
});
`,
    right: `test.describe('Checkout', () => {
  test('pays the order', async ({ page }) => {
    await page.getByRole('button', { name: 'Pay' }).click();
    await expect(page.getByText('Thank you')).toBeVisible();
  });
});
`,
    note: "A second argument is allowed when it is a message: `expect(total, 'total with tax').toBe(12)`."
  },
  {
    rule: 'playwright/valid-expect-in-promise',
    summary: 'Use `await` for a promise that has an `expect` in its `then()`. Otherwise the test can end before the check runs.',
    wrong: `test.describe('Shop server', () => {
  test('is running', async () => {
    fetch('http://localhost:4200/health').then((response) => {
      expect(response.status).toBe(200);
    });
  });
});
`,
    right: `test.describe('Shop server', () => {
  test('is running', async () => {
    const response = await fetch('http://localhost:4200/health');

    expect(response.status).toBe(200);
  });
});
`,
    note: 'The rule misses this mistake in tests with exactly one parameter, such as `async ({ page }) =>`.'
  },
  {
    rule: 'playwright/valid-test-tags',
    summary: 'Start every tag with `@`, and write tags as a string or a list of strings.',
    wrong: `test.describe('Cart', () => {
  test('shows the empty cart', { tag: 'smoke' }, async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });
});
`,
    right: `test.describe('Cart', () => {
  test('shows the empty cart', { tag: '@smoke' }, async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText('Your cart is empty')).toBeVisible();
  });
});
`
  },
  {
    rule: 'playwright/valid-title',
    summary:
      'Write titles as text that is not empty, has no space at the start or end, and does not begin with the word `test` or `describe`.',
    wrong: `test.describe('Cart', () => {
  test('test shows the empty cart', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText('Your cart is empty')).toBeVisible();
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
  }
];
