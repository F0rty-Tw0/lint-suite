import rxjsEslint from '@smarttools/eslint-plugin-rxjs';
import { defineConfig } from 'eslint/config';

/**
 * RxJS rules for JS and TS files (`.js`, `.jsx`, `.cjs`, `.mjs`, `.ts`, `.tsx`, `.cts`, `.mts`); needs type information.
 *
 * Extends: [@smarttools/eslint-plugin-rxjs `recommended`](https://github.com/DaveMBush/eslint-plugin-rxjs#readme).
 *
 * [All rules with examples](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/rxjs.md).
 *
 * Rules:
 * - `@smarttools/rxjs/prefer-observer`: pass one observer object to `subscribe` and `tap`, not separate callbacks.
 * - `@smarttools/rxjs/finnish` (warn): observable names end in `$` (Finnish notation).
 * - `@smarttools/rxjs/no-ignored-subscription` (warn): the subscription returned by `subscribe` must not be dropped.
 * - `@smarttools/rxjs/no-ignored-error` (warn): every `subscribe` call needs an error handler.
 * - `@smarttools/rxjs/no-unsafe-switchmap`: no `switchMap` in effects and epics for actions that must not be cancelled.
 * - `@smarttools/rxjs/no-unsafe-catch`: no `catchError` in effects and epics where it would complete the whole effect.
 * - `@smarttools/rxjs/no-unsafe-first`: no `first` or `take` in effects and epics where it would complete the whole effect.
 * - `@smarttools/rxjs/no-topromise`: no `toPromise()`; use `firstValueFrom()` or `lastValueFrom()`.
 * - `@smarttools/rxjs/throw-error`: error notifications must carry `Error` values.
 * - `@smarttools/rxjs/no-exposed-subjects`: subjects must be private.
 * - `@smarttools/rxjs/no-cyclic-action`: effects and epics must not re-emit the action they filter on (infinite loop).
 * - `@smarttools/rxjs/no-subscribe-handlers` (warn): no handlers passed to `subscribe`; put side effects in operators.
 *
 * Turned off:
 * - `@smarttools/rxjs/no-async-subscribe`: async functions passed to `subscribe` are allowed.
 *
 * Turned off in `*.spec.ts`, `*.test.ts`, `*.spec.js`, `*.test.js`:
 * - `@smarttools/rxjs/no-ignored-subscription`: tests may subscribe without keeping the subscription.
 * - `@smarttools/rxjs/no-subscribe-handlers`: tests may pass handlers to `subscribe`.
 */
export const rxjs = defineConfig([
  {
    files: [
      '**/*.js',
      '**/*.jsx',
      '**/*.cjs',
      '**/*.mjs',
      '**/*.ts',
      '**/*.tsx',
      '**/*.cts',
      '**/*.mts'
    ],
    languageOptions: {
      parserOptions: {
        projectService: true
      }
    },
    extends: [rxjsEslint.configs.recommended]
  },
  {
    files: [
      '**/*.js',
      '**/*.jsx',
      '**/*.cjs',
      '**/*.mjs',
      '**/*.ts',
      '**/*.tsx',
      '**/*.cts',
      '**/*.mts'
    ],
    rules: {
      '@smarttools/rxjs/prefer-observer': 'error',
      '@smarttools/rxjs/finnish': 'warn',
      '@smarttools/rxjs/no-ignored-subscription': 'warn',
      '@smarttools/rxjs/no-ignored-error': 'warn',
      '@smarttools/rxjs/no-unsafe-switchmap': 'error',
      '@smarttools/rxjs/no-unsafe-catch': 'error',
      '@smarttools/rxjs/no-unsafe-first': 'error',
      '@smarttools/rxjs/no-topromise': 'error',
      '@smarttools/rxjs/throw-error': 'error',
      '@smarttools/rxjs/no-async-subscribe': 'off',
      '@smarttools/rxjs/no-exposed-subjects': 'error', // Enforce subject encapsulation
      '@smarttools/rxjs/no-cyclic-action': 'error', // Prevent infinite loops in NgRx effects
      '@smarttools/rxjs/no-subscribe-handlers': 'warn' // Prefer observer objects (complements prefer-observer)
    }
  },
  {
    files: ['**/*.spec.ts', '**/*.test.ts', '**/*.spec.js', '**/*.test.js'],
    rules: {
      '@smarttools/rxjs/no-ignored-subscription': 'off',
      '@smarttools/rxjs/no-subscribe-handlers': 'off'
    }
  }
]);
