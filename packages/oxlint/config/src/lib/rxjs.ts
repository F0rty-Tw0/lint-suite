import type { OxlintConfig } from 'oxlint';

import { RXJS_PLUGIN } from '../common/js-plugin.const.ts';

/**
 * The type-free RxJS rules from `@smarttools/eslint-plugin-rxjs`, for every file oxlint lints.
 *
 * Categories: `correctness` off.
 *
 * Examples: [rules of the `rxjs` ESLint preset](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/rxjs.md).
 *
 * Rules:
 * - `@smarttools/rxjs/no-ignored-replay-buffer`: `ReplaySubject`, `publishReplay` and `shareReplay` need a buffer size.
 * - `@smarttools/rxjs/no-ignored-takewhile-value`: the `takeWhile` predicate must use its value.
 * - `@smarttools/rxjs/no-index`: no imports from RxJS index modules.
 * - `@smarttools/rxjs/no-internal`: no imports of RxJS internals.
 * - `@smarttools/rxjs/no-sharereplay`: no `shareReplay`, except with a config object.
 */
export const rxjs: OxlintConfig = {
  categories: { correctness: 'off' },
  jsPlugins: [RXJS_PLUGIN],
  rules: {
    '@smarttools/rxjs/no-ignored-replay-buffer': 'error',
    '@smarttools/rxjs/no-ignored-takewhile-value': 'error',
    '@smarttools/rxjs/no-index': 'error',
    '@smarttools/rxjs/no-internal': 'error',
    '@smarttools/rxjs/no-sharereplay': ['error', { allowConfig: true }]
  }
};
