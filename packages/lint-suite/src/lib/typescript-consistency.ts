import { TS_FILES } from '@lint-suite/rule-internals/common/file-globs.const.ts';
import { defineConfig } from 'eslint/config';

export const typescriptConsistency = defineConfig([
  {
    files: TS_FILES,
    rules: {
      '@typescript-eslint/consistent-type-assertions': ['error', { assertionStyle: 'never' }],
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports', fixStyle: 'separate-type-imports' }],
      '@typescript-eslint/naming-convention': [
        'error',
        {
          selector: ['objectLiteralProperty', 'objectLiteralMethod'],
          modifiers: ['requiresQuotes'],
          format: null
        },
        {
          selector: 'objectLiteralMethod',
          format: ['camelCase', 'PascalCase']
        },
        {
          selector: 'objectLiteralProperty',
          format: ['camelCase', 'snake_case', 'PascalCase', 'UPPER_CASE'],
          leadingUnderscore: 'allowDouble'
        },
        {
          selector: 'typeProperty',
          modifiers: ['requiresQuotes'],
          format: null
        },
        {
          selector: 'typeProperty',
          format: ['camelCase', 'snake_case', 'PascalCase', 'UPPER_CASE'],
          leadingUnderscore: 'allowDouble'
        },
        {
          selector: 'parameter',
          format: ['camelCase'],
          leadingUnderscore: 'allow'
        },
        { selector: 'default', format: ['camelCase'] },
        { selector: 'variable', format: ['camelCase', 'UPPER_CASE'] },
        { selector: 'function', format: ['camelCase'] },
        { selector: 'typeLike', format: ['PascalCase'] },
        {
          selector: 'property',
          modifiers: ['requiresQuotes'],
          format: null
        },
        {
          selector: 'property',
          format: ['camelCase', 'PascalCase', 'snake_case']
        }
      ]
    }
  }
]);
