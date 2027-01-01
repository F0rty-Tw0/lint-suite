import { SPEC_FILES, STORIES_FILES, TS_FILES } from '@lint-suite/rule-internals/common/file-globs.const.ts';
import { ACTION_RESTRICTIONS } from '@lint-suite/rule-internals/common/restricted-syntax.const.ts';
import { defineConfig } from 'eslint/config';

import { ACTION_FILES } from './action-files.const.ts';

export const typescriptOverrides = defineConfig([
  {
    files: TS_FILES,
    languageOptions: {
      parserOptions: {
        projectService: true
      }
    },
    rules: {
      '@typescript-eslint/prefer-readonly': 'error'
    }
  },
  {
    files: ACTION_FILES,
    rules: {
      // NGXS groups related actions in a namespace; enums stay banned.
      'no-restricted-syntax': ['error', ...ACTION_RESTRICTIONS],
      '@typescript-eslint/no-namespace': 'off',
      '@typescript-eslint/no-extraneous-class': 'off'
    }
  },
  {
    files: SPEC_FILES,
    rules: {
      'no-empty-function': 'off',
      '@typescript-eslint/no-empty-function': 'off',
      '@typescript-eslint/unbound-method': 'off'
    }
  },
  {
    files: STORIES_FILES,
    rules: {
      '@typescript-eslint/naming-convention': 'off'
    }
  }
]);
