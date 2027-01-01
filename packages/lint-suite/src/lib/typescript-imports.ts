import { TS_FILES } from '@lint-suite/rule-internals/common/file-globs.const.ts';
import { defineConfig } from 'eslint/config';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';

const pathGroups = [
  { pattern: '@angular/**', group: 'builtin', position: 'before' },
  { pattern: '@nestjs/**', group: 'builtin', position: 'before' },
  { pattern: '@shared/**', group: 'internal', position: 'before' },
  { pattern: '@backend/**', group: 'internal', position: 'before' },
  { pattern: '@frontend/**', group: 'internal', position: 'before' },
  { pattern: '@*/shared/**', group: 'internal', position: 'before' },
  { pattern: '@*/frontend/**', group: 'internal', position: 'after' },
  { pattern: '@*/backend/**', group: 'internal', position: 'after' }
];

export const typescriptImports = defineConfig([
  {
    files: TS_FILES,
    rules: {
      'import-x/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', ['parent', 'sibling'], 'index', 'unknown'],
          pathGroups,
          pathGroupsExcludedImportTypes: ['builtin'],
          'newlines-between': 'always',
          alphabetize: { order: 'asc', caseInsensitive: true }
        }
      ],
      // TypeScript reports these two itself.
      'import-x/namespace': 'off',
      'import-x/default': 'off',
      'import-x/no-named-as-default': 'off',
      // Reports normal uses of a default import, such as `tseslint.parser`.
      'import-x/no-named-as-default-member': 'off',
      // TypeScript reports a missing module itself, and honours `customConditions`, which the import-x resolver does not read.
      'import-x/no-unresolved': 'off',
      'import-x/no-duplicates': 'error',
      'import-x/no-useless-path-segments': 'error',
      'import-x/newline-after-import': 'error',
      'import-x/first': 'error',
      'import-x/no-mutable-exports': 'error',
      'import-x/no-self-import': 'error',
      'import-x/no-self-package-import': 'error',
      'import-x/no-cycle': ['error', { maxDepth: 2, ignoreExternal: true }],
      'import-x/consistent-type-specifier-style': ['error', 'prefer-top-level'],
      'import-x/no-anonymous-default-export': 'error'
    },
    settings: {
      'import-x/resolver-next': [
        createTypeScriptImportResolver({
          alwaysTryTypes: true
        })
      ]
    }
  }
]);
