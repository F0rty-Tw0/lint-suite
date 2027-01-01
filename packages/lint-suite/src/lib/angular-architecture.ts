import {
  DEV_MODE_RESTRICTIONS,
  ROUTE_FUNCTION_RESTRICTION
} from '@lint-suite/rule-internals/common/angular-app-restrictions.const.ts';
import { BROWSER_GLOBAL_FILES } from '@lint-suite/rule-internals/common/angular-files.const.ts';
import { ANGULAR_RESTRICTIONS, BROWSER_GLOBAL_RESTRICTIONS } from '@lint-suite/rule-internals/common/angular-restrictions.const.ts';
import { ACTION_FILES } from '@lint-suite/rule-internals/common/file-globs.const.ts';
import { LAYER_FETCH } from '@lint-suite/rule-internals/common/layer-fetch.const.ts';
import { CONFIG_FOLDERS, OUTSIDE_FILES, PURE_LAYER_FILES, TEST_FILES } from '@lint-suite/rule-internals/common/layer-files.const.ts';
import { defineConfig } from 'eslint/config';

import { angularBarrels } from './angular-barrels.ts';
import { PROCESS_ENV } from './layer-restrictions.const.ts';
import { filesInBoth } from './utils/files-in-both.util.ts';

// A later block replaces the list of an earlier one, so each list repeats the entries of `angular`, `typescript` and `boundaries`.
const SYNTAX_RESTRICTIONS = [...ANGULAR_RESTRICTIONS, ...DEV_MODE_RESTRICTIONS];
const LAYER_GLOBALS = [...BROWSER_GLOBAL_RESTRICTIONS, ...LAYER_FETCH.globals];

const PURE_LAYER_TS_FILES = filesInBoth(['**/*.ts'], PURE_LAYER_FILES);

/** Where the parts of an Angular app belong; spread into `angular`. */
export const angularArchitecture = defineConfig([
  {
    files: ['**/src/**/*.ts'],
    ignores: [...ACTION_FILES, ...TEST_FILES],
    rules: {
      // NGXS learns from Angular whether this is a development build.
      // Bad: developmentMode: true   Good: developmentMode: isDevMode()
      'no-restricted-syntax': ['error', ...SYNTAX_RESTRICTIONS]
    }
  },
  {
    files: ['**/src/**/*.routes.ts'],
    ignores: TEST_FILES,
    rules: {
      // A file with an Angular route table holds the table only.
      // Bad: const guard = () => true;   Good: import { guard } from './guard'
      'no-restricted-syntax': ['error', ...SYNTAX_RESTRICTIONS, ROUTE_FUNCTION_RESTRICTION]
    }
  },
  {
    files: PURE_LAYER_TS_FILES,
    ignores: [...BROWSER_GLOBAL_FILES, ...OUTSIDE_FILES],
    rules: {
      // Bad: fetch(url) in feature/   Good: feature/ calls the service in data-access/
      'no-restricted-globals': ['error', { ...LAYER_FETCH, globals: LAYER_GLOBALS }]
    }
  },
  // Bad: from './feature'   Good: from './feature/home/home'
  ...angularBarrels,
  {
    files: ['**/src/app/**/*.ts'],
    ignores: [...CONFIG_FOLDERS, ...TEST_FILES, '**/*.schema.ts'],
    rules: {
      // The environment is read and checked in one place.
      // Bad: process.env.PORT in app.config.ts   Good: import it from config/
      'no-restricted-properties': ['error', PROCESS_ENV]
    }
  }
]);
