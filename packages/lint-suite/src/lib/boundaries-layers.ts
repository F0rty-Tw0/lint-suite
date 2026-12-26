import { LAYER_FETCH } from '@lint-suite/rule-internals/common/layer-fetch.const.ts';
import {
  ENVIRONMENT_FILES,
  LAYER_FILES,
  OUTSIDE_FILES,
  PURE_LAYER_FILES
} from '@lint-suite/rule-internals/common/layer-files.const.ts';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

import { ENVIRONMENT_IMPORTS, LAYER_IMPORTS, PROCESS_ENV } from './layer-restrictions.const.ts';
import { filesInBoth } from './utils/files-in-both.util.ts';

const plugins = { '@typescript-eslint': tseslint.plugin };

// A file in both lists of folders takes both lists of imports: a later block replaces the list of an earlier one.
const PURE_AND_LAYER_FILES = filesInBoth(PURE_LAYER_FILES, LAYER_FILES);
const ALL_IMPORTS = [...LAYER_IMPORTS, ...ENVIRONMENT_IMPORTS];

/** What a layer file may reach outside the program; spread into `boundaries`. */
export const boundariesLayers = defineConfig([
  {
    files: PURE_LAYER_FILES,
    ignores: OUTSIDE_FILES,
    plugins,
    rules: {
      // Only data-access/ and config/ talk to files, servers and databases.
      // Bad: readFileSync(path) in utils/   Good: utils/ takes the text
      '@typescript-eslint/no-restricted-imports': ['error', { paths: LAYER_IMPORTS }],
      'no-restricted-globals': ['error', LAYER_FETCH]
    }
  },
  {
    files: LAYER_FILES,
    ignores: ENVIRONMENT_FILES,
    plugins,
    rules: {
      // The environment is read and checked in one place.
      // Bad: process.env.PORT in feature/   Good: config/ exports the port
      'no-restricted-properties': ['error', PROCESS_ENV],
      // Bad: import { env } from 'node:process'
      '@typescript-eslint/no-restricted-imports': ['error', { paths: ENVIRONMENT_IMPORTS }]
    }
  },
  {
    files: PURE_AND_LAYER_FILES,
    ignores: [...OUTSIDE_FILES, ...ENVIRONMENT_FILES],
    plugins,
    rules: {
      '@typescript-eslint/no-restricted-imports': ['error', { paths: ALL_IMPORTS }]
    }
  }
]);
