import { E2E_FILES } from '@lint-suite/rule-internals/common/file-globs.const.ts';
import { PAGE_ASSERTIONS } from '@lint-suite/rule-internals/common/playwright-assertions.const.ts';
import globals from 'globals';
import type { OxlintConfig } from 'oxlint';

import { PLAYWRIGHT_PLUGIN } from '../common/js-plugin.const.ts';
import { toOxlintGlobals } from '../utils/oxlint-globals.util.ts';

const environment = globals['shared-node-browser'];

/**
 * Playwright rules from `eslint-plugin-playwright` for `.e2e.ts` and `.e2e.js` files, with globals shared by Node and
 * browsers.
 *
 * Categories: `correctness` off.
 *
 * Examples: [rules of the `playwright` ESLint preset](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/playwright.md).
 *
 * A call of a function or method named `expect...`, such as `cartPage.expectTotal()`, counts as an assertion.
 *
 * Rules (e2e files):
 * - `playwright/consistent-spacing-between-blocks` (warn): a blank line between test blocks such as `test`, `test.step`
 *   and hooks.
 * - `playwright/expect-expect` (warn): every test makes an assertion.
 * - `playwright/max-nested-describe` (warn): limits how deep `describe` blocks nest.
 * - `playwright/missing-playwright-await`: async Playwright APIs such as web-first assertions must be awaited.
 * - `playwright/no-conditional-expect` (warn): no `expect` called conditionally.
 * - `playwright/no-conditional-in-test` (warn): no conditional logic in tests.
 * - `playwright/no-duplicate-hooks` (warn): no duplicate setup or teardown hooks in one block.
 * - `playwright/no-duplicate-slow` (warn): at most one `test.slow()` call per test.
 * - `playwright/no-element-handle` (warn): use locators instead of `ElementHandle`.
 * - `playwright/no-eval` (warn): use `locator.evaluate` or `locator.evaluateAll` instead of `page.$eval` or `page.$$eval`.
 * - `playwright/no-focused-test`: no `.only()` tests.
 * - `playwright/no-force-option` (warn): no `{ force: true }` option.
 * - `playwright/no-identical-title` (warn): no two tests with the same title.
 * - `playwright/no-nested-step` (warn): no `test.step()` inside another step.
 * - `playwright/no-networkidle`: no `networkidle` option.
 * - `playwright/no-page-pause` (warn): no `page.pause()`.
 * - `playwright/no-skipped-test` (warn): no `.skip()` tests.
 * - `playwright/no-standalone-expect`: `expect` only inside `test` blocks.
 * - `playwright/no-unnecessary-assertions`: no assertions on a locator that can never fail.
 * - `playwright/no-unsafe-references`: no outer variables referenced inside `page.evaluate()` or `page.addInitScript()`
 *   callbacks.
 * - `playwright/no-unused-locators`: no locators that are created and never used.
 * - `playwright/no-useless-await` (warn): no `await` on Playwright methods that do not return a promise.
 * - `playwright/no-useless-not` (warn): no `not` matcher where a more specific matcher exists.
 * - `playwright/no-wait-for-navigation`: no `page.waitForNavigation()`.
 * - `playwright/no-wait-for-selector` (warn): no `page.waitForSelector()`.
 * - `playwright/no-wait-for-timeout` (warn): no `page.waitForTimeout()`.
 * - `playwright/prefer-hooks-in-order` (warn): hooks in a consistent order: `beforeAll`, `beforeEach`, `afterEach`,
 *   `afterAll`.
 * - `playwright/prefer-hooks-on-top`: hooks come before the test cases in a block.
 * - `playwright/prefer-locator`: use locators instead of page methods such as `page.click()`.
 * - `playwright/prefer-to-have-count`: use `toHaveCount()` instead of asserting on `count()`.
 * - `playwright/prefer-to-have-length`: use `toHaveLength()` instead of asserting on `.length`.
 * - `playwright/prefer-web-first-assertions`: use web-first assertions such as `toBeVisible()` instead of asserting on
 *   `isVisible()`.
 * - `playwright/valid-describe-callback`: `describe` callbacks must be valid.
 * - `playwright/valid-expect`: `expect()` must be used correctly.
 * - `playwright/valid-expect-in-promise`: a promise with expectations in its chain must be awaited or returned.
 * - `playwright/valid-test-tags`: test tags must have a valid format.
 * - `playwright/valid-title`: test titles must be valid.
 * - `playwright/prefer-native-locators`: use native locators such as `getByRole()` instead of matching attribute
 *   selectors.
 * - `playwright/no-nth-methods` (warn): no `first()`, `last()` or `nth()`.
 * - `playwright/prefer-to-be`: use `toBe()` for primitive literals.
 * - `playwright/prefer-comparison-matcher`: use built-in comparison matchers such as `toBeGreaterThan()`.
 * - `playwright/require-top-level-describe` (warn): tests and hooks belong inside a `test.describe` block.
 * - `playwright/no-export`: no `export` in test files.
 * - `playwright/no-test-return-statement`: tests do not return values.
 * - `playwright/no-template-literal-title`: no template literals in test, describe and step titles.
 * - `playwright/prefer-ending-with-an-expect`: a test ends with an assertion.
 * - `playwright/require-annotation-reason`: `.skip()` and `.fixme()` need a reason.
 * - `playwright/no-action-timeout`: no `timeout` option on actions.
 * - `playwright/no-magic-timeouts`: no literal numbers as timeout values.
 *
 * Turned off (e2e files):
 * - `eslint/no-empty-pattern`: Playwright fixtures that use no other fixture take an empty `{}` pattern.
 */
export const playwright: OxlintConfig = {
  categories: { correctness: 'off' },
  jsPlugins: [PLAYWRIGHT_PLUGIN],
  overrides: [
    {
      files: E2E_FILES,
      globals: toOxlintGlobals(environment),
      rules: {
        'eslint/no-empty-pattern': 'off',
        'playwright/consistent-spacing-between-blocks': 'warn',
        'playwright/expect-expect': ['warn', PAGE_ASSERTIONS],
        'playwright/max-nested-describe': 'warn',
        'playwright/missing-playwright-await': 'error',
        'playwright/no-conditional-expect': 'warn',
        'playwright/no-conditional-in-test': 'warn',
        'playwright/no-duplicate-hooks': 'warn',
        'playwright/no-duplicate-slow': 'warn',
        'playwright/no-element-handle': 'warn',
        'playwright/no-eval': 'warn',
        'playwright/no-focused-test': 'error',
        'playwright/no-force-option': 'warn',
        'playwright/no-identical-title': 'warn',
        'playwright/no-nested-step': 'warn',
        'playwright/no-networkidle': 'error',
        'playwright/no-page-pause': 'warn',
        'playwright/no-skipped-test': 'warn',
        'playwright/no-standalone-expect': 'error',
        'playwright/no-unnecessary-assertions': 'error',
        'playwright/no-unsafe-references': 'error',
        'playwright/no-unused-locators': 'error',
        'playwright/no-useless-await': 'warn',
        'playwright/no-useless-not': 'warn',
        'playwright/no-wait-for-navigation': 'error',
        'playwright/no-wait-for-selector': 'warn',
        'playwright/no-wait-for-timeout': 'warn',
        'playwright/prefer-hooks-in-order': 'warn',
        'playwright/prefer-hooks-on-top': 'error',
        'playwright/prefer-locator': 'error',
        'playwright/prefer-to-have-count': 'error',
        'playwright/prefer-to-have-length': 'error',
        'playwright/prefer-web-first-assertions': 'error',
        'playwright/valid-describe-callback': 'error',
        'playwright/valid-expect': 'error',
        'playwright/valid-expect-in-promise': 'error',
        'playwright/valid-test-tags': 'error',
        'playwright/valid-title': 'error',
        'playwright/prefer-native-locators': 'error',
        'playwright/no-nth-methods': 'warn',
        'playwright/prefer-to-be': 'error',
        'playwright/prefer-comparison-matcher': 'error',
        'playwright/require-top-level-describe': 'warn',
        'playwright/no-export': 'error',
        'playwright/no-test-return-statement': 'error',
        'playwright/no-template-literal-title': 'error',
        'playwright/prefer-ending-with-an-expect': ['error', PAGE_ASSERTIONS],
        'playwright/require-annotation-reason': 'error',
        'playwright/no-action-timeout': 'error',
        'playwright/no-magic-timeouts': 'error'
      }
    }
  ]
};
