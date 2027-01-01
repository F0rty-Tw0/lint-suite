import { E2E_FILES } from '@lint-suite/rule-internals/common/file-globs.const.ts';
import { PAGE_ASSERTIONS } from '@lint-suite/rule-internals/common/playwright-assertions.const.ts';
import { defineConfig } from 'eslint/config';
import playwrightEslint from 'eslint-plugin-playwright';

/**
 * Playwright rules for end-to-end test files (`*.e2e.ts`, `*.e2e.js`).
 *
 * Extends: [eslint-plugin-playwright `flat/recommended`](https://github.com/mskelton/eslint-plugin-playwright#readme).
 *
 * [All rules with examples](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/playwright.md).
 *
 * A call of a function or method named `expect...`, such as `cartPage.expectTotal()`, counts as an assertion.
 *
 * Rules:
 * - `playwright/prefer-locator`: use locators instead of page methods such as `page.click()`.
 * - `playwright/prefer-native-locators`: use native locators such as `getByRole()` instead of attribute selectors.
 * - `playwright/no-nth-methods` (warn): no `first()`, `last()` or `nth()`.
 * - `playwright/prefer-to-be`: use `toBe()` for primitive literals.
 * - `playwright/prefer-to-have-count`: use `toHaveCount()` instead of asserting on `count()`.
 * - `playwright/prefer-to-have-length`: use `toHaveLength()` instead of asserting on `.length`.
 * - `playwright/prefer-comparison-matcher`: use built-in comparison matchers such as `toBeGreaterThan()`.
 * - `playwright/prefer-hooks-on-top`: hooks come before the test cases in a block.
 * - `playwright/require-top-level-describe` (warn): tests and hooks sit inside a `test.describe` block.
 * - `playwright/no-export`: test files export nothing.
 * - `playwright/no-test-return-statement`: tests must not return a value.
 * - `playwright/no-template-literal-title`: test, describe and step titles are plain strings, not template literals.
 * - `playwright/expect-expect` (warn): every test makes an assertion.
 * - `playwright/prefer-ending-with-an-expect`: the last statement of a test is an assertion.
 * - `playwright/require-annotation-reason`: `.skip()` and `.fixme()` need a reason.
 * - `playwright/no-action-timeout`: no `timeout` option on actions.
 * - `playwright/no-magic-timeouts`: timeout values must not be magic numbers.
 */
export const playwright = defineConfig([
  {
    ...playwrightEslint.configs['flat/recommended'],
    files: E2E_FILES,
    rules: {
      ...playwrightEslint.configs['flat/recommended'].rules,
      // Locator best practices
      'playwright/prefer-locator': 'error',
      'playwright/prefer-native-locators': 'error',
      'playwright/no-nth-methods': 'warn',
      // Matcher improvements
      'playwright/prefer-to-be': 'error',
      'playwright/prefer-to-have-count': 'error',
      'playwright/prefer-to-have-length': 'error',
      'playwright/prefer-comparison-matcher': 'error',
      // Test structure
      'playwright/prefer-hooks-on-top': 'error',
      'playwright/require-top-level-describe': 'warn',
      'playwright/no-export': 'error',
      'playwright/no-test-return-statement': 'error',
      'playwright/no-template-literal-title': 'error',
      'playwright/expect-expect': ['warn', PAGE_ASSERTIONS],
      'playwright/prefer-ending-with-an-expect': ['error', PAGE_ASSERTIONS],
      'playwright/require-annotation-reason': 'error',
      // Timeouts
      'playwright/no-action-timeout': 'error',
      'playwright/no-magic-timeouts': 'error'
    }
  }
]);
