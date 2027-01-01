import { JS_FILES, SPEC_FILES, STATE_FILES, TS_FILES } from '@lint-suite/rule-internals/common/file-globs.const.ts';
import { defineConfig } from 'eslint/config';

export const baseLimits = defineConfig([
  {
    files: [...JS_FILES, ...TS_FILES],
    rules: {
      'max-lines': [
        'error',
        {
          max: 150,
          skipBlankLines: true,
          skipComments: true
        }
      ]
    }
  },
  {
    files: SPEC_FILES,
    rules: {
      'max-lines-per-function': 'off',
      complexity: ['warn', { max: 3 }],
      'max-lines': [
        'error',
        {
          max: 300,
          skipBlankLines: true,
          skipComments: true
        }
      ]
    }
  },
  {
    files: STATE_FILES,
    rules: {
      'class-methods-use-this': 'off'
    }
  }
]);
