import { VITEST_FILES } from '@lint-suite/rule-internals/common/file-globs.const.ts';
import { VITEST_RESTRICTIONS } from '@lint-suite/rule-internals/common/vitest-restrictions.const.ts';
import type { OxlintConfig } from 'oxlint';

import { ESLINT_JS_PLUGIN, LOCAL_PLUGIN } from '../common/js-plugin.const.ts';

/**
 * Vitest rules from oxlint's native `vitest` plugin for `.spec` and `.test` files (`.ts` and `.js`), and one rule for the
 * `.ts` files below `src/` that need such a file.
 *
 * Categories: `correctness` off. Enables oxlint's native `vitest` plugin and the `eslint-js` and `local` JS plugins.
 * Put it after `angular`, whose lists it replaces in test files.
 *
 * Examples: [rules of the `vitest` ESLint preset](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/vitest.md).
 *
 * Rules (spec and test files):
 * - `vitest/expect-expect`: every test calls `expect` or `assert`.
 * - `vitest/no-commented-out-tests`: no commented-out tests.
 * - `vitest/no-conditional-expect`: no `expect` inside conditionals or `catch` blocks.
 * - `vitest/no-disabled-tests` (warn): no skipped tests.
 * - `vitest/no-focused-tests`: no `.only` tests.
 * - `vitest/no-identical-title`: no two tests or `describe` blocks with the same title in one scope.
 * - `vitest/no-import-node-test`: no imports from `node:test`.
 * - `vitest/no-interpolation-in-snapshots`: no string interpolation in snapshots.
 * - `vitest/no-mocks-import`: no imports from a `__mocks__` directory.
 * - `vitest/no-standalone-expect`: `expect` only inside `it` or `test` blocks.
 * - `vitest/no-unneeded-async-expect-function`: no needless async wrapper around a promise passed to `expect`.
 * - `vitest/prefer-called-exactly-once-with`: use `toHaveBeenCalledExactlyOnceWith` instead of `toHaveBeenCalledOnce`
 *   plus `toHaveBeenCalledWith`.
 * - `vitest/require-local-test-context-for-concurrent-snapshots`: concurrent snapshot tests use the local test context's
 *   `expect`.
 * - `vitest/valid-describe-callback`: `describe` callbacks must be valid synchronous functions.
 * - `vitest/valid-expect`: `expect()` takes exactly one argument and is followed by a matcher.
 * - `vitest/valid-expect-in-promise`: a promise with expectations in its chain must be awaited or returned.
 * - `vitest/valid-title`: test and `describe` titles must be valid strings.
 * - `vitest/max-nested-describe`: `describe` blocks nest at most 3 deep.
 * - `vitest/prefer-to-be`: use `toBe()` for primitive literals.
 * - `vitest/prefer-to-contain`: use `toContain()` instead of asserting on `.includes()`.
 * - `vitest/prefer-to-have-length`: use `toHaveLength()` instead of asserting on `.length`.
 * - `vitest/prefer-comparison-matcher`: use built-in comparison matchers such as `toBeGreaterThan()`.
 * - `vitest/prefer-strict-equal` (warn): use `toStrictEqual()` instead of `toEqual()`.
 * - `vitest/prefer-spy-on`: use `vi.spyOn` instead of overwriting a method with `vi.fn()`.
 * - `vitest/prefer-hooks-on-top`: hooks come before the test cases in a block.
 * - `vitest/prefer-each` (warn): use `.each` instead of a loop around tests.
 * - `vitest/no-test-return-statement`: tests do not return values.
 * - `vitest/prefer-mock-promise-shorthand`: use `mockResolvedValue` and `mockRejectedValue` instead of returning a
 *   promise from a mock.
 * - `vitest/require-awaited-expect-poll`: `expect.poll()` and `expect.element()` are awaited.
 * - `vitest/no-duplicate-hooks`: at most one hook of each kind in a `describe` block.
 * - `vitest/require-to-throw-message`: `toThrow()` states which error it expects.
 * - `local/no-weak-optional-expect`: no `expect(a?.b)` with a matcher that also passes when `a` is missing.
 * - `eslint-js/no-restricted-syntax`: a test does not end on `toBeTruthy()` or `toBeDefined()` of a plain name
 *   without a sharper check beside it, for `toBeDefined()` also in a test beside it; no `expect` in a `subscribe` or
 *   `addEventListener` callback that may never run; one TestBed `override*` call per statement. Repeats the entries of the `typescript` preset, which this list replaces.
 *
 * Rules for `.ts` files below `src/`:
 * - `local/spec-beside-module`: a spec stands beside each file with a class or a function in `domain-logic/` and `utils/`, and
 *   beside each other file that also decides something.
 */
export const vitest: OxlintConfig = {
  categories: { correctness: 'off' },
  plugins: ['vitest'],
  jsPlugins: [ESLINT_JS_PLUGIN, LOCAL_PLUGIN],
  overrides: [
    {
      files: VITEST_FILES,
      rules: {
        'vitest/expect-expect': [
          'error',
          {
            assertFunctionNames: ['expect', 'assert'],
            additionalTestBlockFunctions: []
          }
        ],
        'vitest/no-commented-out-tests': 'error',
        'vitest/no-conditional-expect': 'error',
        'vitest/no-disabled-tests': 'warn',
        'vitest/no-focused-tests': 'error',
        'vitest/no-identical-title': 'error',
        'vitest/no-import-node-test': 'error',
        'vitest/no-interpolation-in-snapshots': 'error',
        'vitest/no-mocks-import': 'error',
        'vitest/no-standalone-expect': ['error', { additionalTestBlockFunctions: [] }],
        'vitest/no-unneeded-async-expect-function': 'error',
        'vitest/prefer-called-exactly-once-with': 'error',
        'vitest/require-local-test-context-for-concurrent-snapshots': 'error',
        'vitest/valid-describe-callback': 'error',
        'vitest/valid-expect': [
          'error',
          {
            alwaysAwait: false,
            asyncMatchers: ['toReject', 'toResolve'],
            minArgs: 1,
            maxArgs: 1
          }
        ],
        'vitest/valid-expect-in-promise': 'error',
        'vitest/valid-title': [
          'error',
          {
            ignoreTypeOfDescribeName: false,
            allowArguments: false,
            disallowedWords: []
          }
        ],
        'vitest/max-nested-describe': ['error', { max: 3 }],
        'vitest/prefer-to-be': 'error',
        'vitest/prefer-to-contain': 'error',
        'vitest/prefer-to-have-length': 'error',
        'vitest/prefer-comparison-matcher': 'error',
        'vitest/prefer-strict-equal': 'warn',
        'vitest/prefer-spy-on': 'error',
        'vitest/prefer-hooks-on-top': 'error',
        'vitest/prefer-each': 'warn',
        'vitest/no-test-return-statement': 'error',
        'vitest/prefer-mock-promise-shorthand': 'error',
        'vitest/require-awaited-expect-poll': 'error',
        'vitest/no-duplicate-hooks': 'error',
        'vitest/require-to-throw-message': 'error',
        'local/no-weak-optional-expect': 'error',
        'eslint-js/no-restricted-syntax': ['error', ...VITEST_RESTRICTIONS]
      }
    },
    {
      files: ['**/src/**/*.ts'],
      rules: { 'local/spec-beside-module': 'error' }
    }
  ]
};
