import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

import { CONFIG_FOLDERS, DATA_ACCESS_FOLDERS, LAYER_FILES, PURE_LAYER_FILES, TEST_FILES } from './layer-files.const.ts';
import { LAYER_FETCH, LAYER_IMPORTS, PROCESS_ENV } from './layer-restrictions.const.ts';

/** What a layer file may reach outside the program; spread into `boundaries`. */
export const boundariesLayers = defineConfig([
  {
    files: PURE_LAYER_FILES,
    ignores: [...CONFIG_FOLDERS, ...DATA_ACCESS_FOLDERS, ...TEST_FILES],
    plugins: { '@typescript-eslint': tseslint.plugin },
    rules: {
      // Only data-access/ and config/ talk to files, servers and databases.
      // Bad: readFileSync(path) in utils/   Good: utils/ takes the text
      '@typescript-eslint/no-restricted-imports': ['error', { paths: LAYER_IMPORTS }],
      'no-restricted-globals': ['error', LAYER_FETCH]
    }
  },
  {
    files: LAYER_FILES,
    ignores: [...CONFIG_FOLDERS, ...TEST_FILES, '**/*.schema.ts', '**/*.config.*'],
    rules: {
      // The environment is read and checked in one place.
      // Bad: process.env.PORT in feature/   Good: config/ exports the port
      'no-restricted-properties': ['error', PROCESS_ENV]
    }
  }
]);
