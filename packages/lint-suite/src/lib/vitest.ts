import { VITEST_FILES } from '@lint-suite/rule-internals/common/file-globs.const.ts';
import { VITEST_RESTRICTIONS } from '@lint-suite/rule-internals/common/vitest-restrictions.const.ts';
import vitestEslint from '@vitest/eslint-plugin';
import { defineConfig } from 'eslint/config';

import { localPlugin } from './typescript-local-plugin.ts';

const vitestPlugin = {
  vitest: vitestEslint,
  local: localPlugin
};

/**
 * Vitest rules for test files (`*.spec.ts`, `*.spec.js`, `*.test.ts`, `*.test.js`), and one rule for the `.ts` files below
 * `src/` that need such a file.
 *
 * Extends: [@vitest/eslint-plugin `recommended`](https://github.com/vitest-dev/eslint-plugin-vitest#readme).
 *
 * [All rules with examples](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/vitest.md).
 *
 * Rules:
 * - `vitest/max-nested-describe`: at most 3 nested `describe` blocks.
 * - `vitest/prefer-to-be`: use `toBe()` for primitive literals.
 * - `vitest/prefer-to-contain`: use `toContain()` instead of asserting on `includes()`.
 * - `vitest/prefer-to-have-length`: use `toHaveLength()` instead of asserting on `.length`.
 * - `vitest/prefer-comparison-matcher`: use built-in comparison matchers such as `toBeGreaterThan()`.
 * - `vitest/prefer-strict-equal` (warn): use `toStrictEqual()` instead of `toEqual()`.
 * - `vitest/prefer-spy-on`: use `vi.spyOn()` instead of overwriting a method with `vi.fn()`.
 * - `vitest/prefer-hooks-on-top`: hooks come before the test cases in a block.
 * - `vitest/prefer-each` (warn): use `each` instead of looping over test cases by hand.
 * - `vitest/no-test-return-statement`: tests must not return a value.
 * - `vitest/prefer-mock-promise-shorthand`: use `mockResolvedValue()` and `mockRejectedValue()` instead of returning a
 *   promise from a mock.
 * - `vitest/require-awaited-expect-poll`: `expect.poll()` and `expect.element()` are awaited.
 * - `vitest/no-conditional-in-test`: no `if` in a test; replace a guard such as `if (!x) return;` with `assert(x, 'reason')`.
 * - `vitest/no-duplicate-hooks`: at most one hook of each kind in a `describe` block.
 * - `vitest/require-to-throw-message`: `toThrow()` states which error it expects.
 * - `vitest/prefer-vi-mocked`: use `vi.mocked(fn)` instead of `fn as Mock`. Fixes.
 * - `local/no-weak-optional-expect`: no `expect(a?.b)` with a matcher that also passes when `a` is missing.
 * - `no-restricted-syntax`: a test does not end on `toBeTruthy()` or `toBeDefined()` of a plain name without a sharper
 *   check beside it, for `toBeDefined()` also in a test beside it; no `expect` in a `subscribe` or `addEventListener`
 *   callback that may never run; one TestBed `override*` call per statement. Repeats the entries of the `typescript` preset, which this list replaces.
 *
 * Rules for `.ts` files below `src/`:
 * - `local/spec-beside-module`: a spec stands beside each file with a class or a function in `domain-logic/` and `utils/`, and
 *   beside each other file that also decides something.
 */
export const vitest = defineConfig([
  {
    files: VITEST_FILES,
    plugins: vitestPlugin,
    rules: {
      ...vitestEslint.configs.recommended.rules,
      'vitest/max-nested-describe': ['error', { max: 3 }],
      // Matcher improvements
      'vitest/prefer-to-be': 'error',
      'vitest/prefer-to-contain': 'error',
      'vitest/prefer-to-have-length': 'error',
      'vitest/prefer-comparison-matcher': 'error',
      'vitest/prefer-strict-equal': 'warn',
      // Test quality
      'vitest/prefer-spy-on': 'error',
      'vitest/prefer-hooks-on-top': 'error',
      'vitest/prefer-each': 'warn',
      'vitest/no-test-return-statement': 'error',
      'vitest/prefer-mock-promise-shorthand': 'error',
      'vitest/require-awaited-expect-poll': 'error',
      'vitest/no-conditional-in-test': 'error',
      'vitest/no-duplicate-hooks': 'error',
      'vitest/require-to-throw-message': 'error',
      'vitest/prefer-vi-mocked': 'error',
      // Bad: expect(a?.b).toBeUndefined()   Good: assert(a, 'reason'); expect(a.b).toBeUndefined()
      'local/no-weak-optional-expect': 'error',
      // Bad: expect(order).toBeTruthy()   Good: expect(order.total).toBe(12)
      'no-restricted-syntax': ['error', ...VITEST_RESTRICTIONS]
    }
  },
  {
    files: ['**/src/**/*.ts'],
    plugins: { local: localPlugin },
    rules: {
      // Bad: utils/total.util.ts alone   Good: utils/total.util.ts and utils/total.util.spec.ts
      'local/spec-beside-module': 'error'
    }
  }
]);
