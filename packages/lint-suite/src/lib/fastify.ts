import { ACTION_FILES } from '@lint-suite/rule-internals/common/file-globs.const.ts';
import { ENVIRONMENT_FILES, LAYER_FILES, TEST_FILES } from '@lint-suite/rule-internals/common/layer-files.const.ts';
import { ACTION_RESTRICTIONS, TYPESCRIPT_RESTRICTIONS } from '@lint-suite/rule-internals/common/restricted-syntax.const.ts';
import { defineConfig } from 'eslint/config';

import { FASTIFY_RESTRICTIONS, PROCESS_OUTPUT_RESTRICTIONS, SERVER_LOG_RESTRICTION } from './fastify-restrictions.const.ts';
import { PROCESS_ENV } from './layer-restrictions.const.ts';
import { localPlugin } from './typescript-local-plugin.ts';
import { filesInBoth } from './utils/files-in-both.util.ts';

const NON_PRODUCTION_FILES = [
  ...TEST_FILES,
  '**/*.config.ts',
  '**/*.setup.ts',
  '**/test-setup.ts',
  '**/__mocks__/**',
  '**/__tests__/**',
  '**/e2e/**',
  '**/test/**',
  '**/testing/**',
  '**/tests/**'
];

const HANDLER_FILES = ['**/feature/**/*.ts', '**/domain-logic/**/*.ts'];
const HANDLER_ACTION_FILES = filesInBoth(HANDLER_FILES, ACTION_FILES);

const LAYER_TS_FILES = filesInBoth(['**/*.ts'], LAYER_FILES);

/**
 * Rules for the production `.ts` files of a server on Fastify and Pino; tests, stories, stubs, mocks, `*.config.ts`,
 * `*.setup.ts` and the folders `__mocks__/`, `__tests__/`, `e2e/`, `test/`, `testing/` and `tests/` are left out. Not part of `recommended`: add it after
 * `recommended` in the config of a server.
 *
 * [All rules with examples](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/fastify.md).
 *
 * Rules:
 * - `local/fetch-needs-signal`: `fetch()` gets a `signal`, such as `AbortSignal.timeout(5000)`, so that it cannot hang.
 * - `no-console`: no `console` calls, also not `console.warn` and `console.error`; log with Pino.
 * - `no-restricted-properties`: no `process.stdout` and `process.stderr`. Repeats the `process.env` entry of the
 *   `boundaries` config for its layer folders.
 * - `no-restricted-syntax`: no `response.status` as an argument of a new `HttpError`, `ApiException` and the like, and
 *   no `{ error }`, `{ e }` or `{ exception }` as the first argument of a Pino call; use `{ err: error }`. In `feature/`
 *   and `domain-logic/` also no `app.log`, `server.log` and `fastify.log`; use `request.log`, which knows the request.
 *   Handing the logger to a function passes: `useAppLogger(app.log)`. Repeats the entries of the `typescript` config,
 *   which this list replaces.
 */
export const fastify = defineConfig([
  {
    files: ['**/*.ts'],
    ignores: NON_PRODUCTION_FILES,
    plugins: { local: localPlugin },
    rules: {
      // Bad: fetch(url)   Good: fetch(url, { signal: AbortSignal.timeout(5000) })
      'local/fetch-needs-signal': 'error',
      // The empty options take back `allow` of the base config; without options, ESLint keeps the earlier ones.
      'no-console': ['error', {}],
      'no-restricted-properties': ['error', ...PROCESS_OUTPUT_RESTRICTIONS],
      'no-restricted-syntax': ['error', ...TYPESCRIPT_RESTRICTIONS, ...FASTIFY_RESTRICTIONS]
    }
  },
  {
    files: ACTION_FILES,
    ignores: NON_PRODUCTION_FILES,
    rules: {
      // Action files may group their actions in a namespace, as in the typescript config.
      'no-restricted-syntax': ['error', ...ACTION_RESTRICTIONS, ...FASTIFY_RESTRICTIONS]
    }
  },
  {
    files: HANDLER_FILES,
    ignores: NON_PRODUCTION_FILES,
    rules: {
      'no-restricted-syntax': ['error', ...TYPESCRIPT_RESTRICTIONS, ...FASTIFY_RESTRICTIONS, SERVER_LOG_RESTRICTION]
    }
  },
  {
    files: HANDLER_ACTION_FILES,
    ignores: NON_PRODUCTION_FILES,
    rules: {
      'no-restricted-syntax': ['error', ...ACTION_RESTRICTIONS, ...FASTIFY_RESTRICTIONS, SERVER_LOG_RESTRICTION]
    }
  },
  {
    files: LAYER_TS_FILES,
    ignores: [...NON_PRODUCTION_FILES, ...ENVIRONMENT_FILES],
    rules: {
      // This list replaces the one of the boundaries config, so it repeats the entry.
      'no-restricted-properties': ['error', ...PROCESS_OUTPUT_RESTRICTIONS, PROCESS_ENV]
    }
  }
]);
