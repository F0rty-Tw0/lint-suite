import { ANGULAR_RESTRICTIONS } from '@lint-suite/rule-internals/common/angular-restrictions.const.ts';
import { defineConfig } from 'eslint/config';

import { ACTION_FILES } from './action-files.const.ts';
import { FEATURE_BARRELS, OWN_FOLDER_BARRELS, PARENT_FOLDER_BARRELS } from './angular-barrels.const.ts';
import { DEV_MODE_RESTRICTIONS, ROUTE_FUNCTION_RESTRICTION } from './angular-restrictions.const.ts';
import { CONFIG_FOLDERS, TEST_FILES } from './layer-files.const.ts';
import { PROCESS_ENV } from './layer-restrictions.const.ts';

// A later block replaces the list of an earlier one, so each list repeats the entries of `angular` and `typescript`.
const SYNTAX_RESTRICTIONS = [...ANGULAR_RESTRICTIONS, ...DEV_MODE_RESTRICTIONS];

const BARREL_IGNORES: string[] = ['**/index.ts', ...TEST_FILES];

/** Where the parts of an Angular app belong; spread into `angular`. */
export const angularArchitecture = defineConfig([
  {
    files: ['**/*.ts'],
    ignores: [...ACTION_FILES, ...TEST_FILES],
    rules: {
      // NGXS learns from Angular whether this is a development build.
      // Bad: developmentMode: true   Good: developmentMode: isDevMode()
      'no-restricted-syntax': ['error', ...SYNTAX_RESTRICTIONS]
    }
  },
  {
    files: ['**/*.routes.ts'],
    ignores: TEST_FILES,
    rules: {
      // A file with an Angular route table holds the table only.
      // Bad: const guard = () => true;   Good: import { guard } from './guard'
      'no-restricted-syntax': ['error', ...SYNTAX_RESTRICTIONS, ROUTE_FUNCTION_RESTRICTION]
    }
  },
  {
    files: ['**/src/app/**/*.ts'],
    ignores: BARREL_IGNORES,
    rules: {
      // The feature barrel and the root barrel pull lazy pages into the start
      // bundle. The two blocks below add the root barrel, whose path depends
      // on the folder.
      // Bad: from './feature'   Good: from './feature/home/home'
      'no-restricted-imports': ['error', { patterns: FEATURE_BARRELS }]
    }
  },
  {
    files: ['**/src/app/*/*.ts', '**/src/app/feature/*/*.ts'],
    ignores: BARREL_IGNORES,
    rules: { 'no-restricted-imports': ['error', { patterns: PARENT_FOLDER_BARRELS }] }
  },
  {
    files: ['**/src/app/*.ts', '**/src/app/feature/*.ts'],
    ignores: BARREL_IGNORES,
    rules: { 'no-restricted-imports': ['error', { patterns: OWN_FOLDER_BARRELS }] }
  },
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
