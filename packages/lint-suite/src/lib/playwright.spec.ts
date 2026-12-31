import { join } from 'node:path';

import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

import { playwright } from './playwright.ts';
import { reportedRuleIds } from './test/utils/reported-rule-ids.spec.util.ts';

const eslint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: playwright
});

const code = `
import { expect, test } from '@playwright/test';

export const name = 'x';

test.describe('suite', () => {
  test.skip();
  test(\`title \${name}\`, async ({ page }) => {
    test.setTimeout(30000);
    await page.click('a', { timeout: 1000 });
  });
  test('returns', async ({ page }) => {
    await expect(page).toHaveTitle('x');

    return;
  });
});
`;

const pageObjectCode = `
import { test } from './app.fixture';

test.describe('suite', () => {
  test('asserts through the page object', async ({ appPage }) => {
    await appPage.open('/');
    await appPage.expectTitle('x');
  });

  test('ends with a step that asserts', async ({ appPage }) => {
    await test.step('open', async () => appPage.open('/'));

    await test.step('title', async () => appPage.expectTitle('x'));
  });
});
`;

const noAssertionCode = `
import { test } from './app.fixture';

test.describe('suite', () => {
  test('only acts', async ({ appPage }) => {
    await appPage.open('/');
    await appPage.expectedTitle();
  });
});
`;

const ASSERTION_RULES = ['playwright/expect-expect', 'playwright/prefer-ending-with-an-expect'];

describe('playwright', () => {
  it.each([
    'playwright/no-export',
    'playwright/no-test-return-statement',
    'playwright/no-template-literal-title',
    'playwright/prefer-ending-with-an-expect',
    'playwright/require-annotation-reason',
    'playwright/no-action-timeout',
    'playwright/no-magic-timeouts'
  ])('reports %s', async (ruleId) => {
    const filePath = join(import.meta.dirname, 'x.e2e.js');
    const ruleIds = await reportedRuleIds(eslint, code, filePath);

    expect(ruleIds).toContain(ruleId);
  });

  it('counts an expect method of a page object as an assertion', async () => {
    const filePath = join(import.meta.dirname, 'x.e2e.js');
    const ruleIds = await reportedRuleIds(eslint, pageObjectCode, filePath);

    expect(ruleIds).toStrictEqual([]);
  });

  it.each(ASSERTION_RULES)('reports %s when no called name is expect followed by a capital', async (ruleId) => {
    const filePath = join(import.meta.dirname, 'x.e2e.js');
    const ruleIds = await reportedRuleIds(eslint, noAssertionCode, filePath);

    expect(ruleIds).toContain(ruleId);
  });
});
