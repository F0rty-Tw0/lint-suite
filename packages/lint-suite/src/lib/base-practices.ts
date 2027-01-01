import comments from '@eslint-community/eslint-plugin-eslint-comments';
import { JS_FILES, TS_FILES } from '@lint-suite/rule-internals/common/file-globs.const.ts';
import { defineConfig } from 'eslint/config';

import { MAX_LINE_LENGTH } from './line-length.const.ts';

export const basePractices = defineConfig([
  {
    files: [...JS_FILES, ...TS_FILES],
    plugins: { '@eslint-community/eslint-comments': comments },
    rules: {
      // Bad: eslint-disable   Good: eslint-disable no-console -- the CLI prints its result
      '@eslint-community/eslint-comments/no-unlimited-disable': 'error',
      '@eslint-community/eslint-comments/require-description': [
        'error',
        { ignore: ['eslint-enable', 'exported', 'global', 'globals'] }
      ],
      'no-param-reassign': 'error',
      'no-alert': 'error',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'no-debugger': 'error',
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      curly: ['error', 'multi-line'],
      'prefer-const': ['error', { destructuring: 'all' }],
      'no-var': 'error',
      'object-shorthand': 'error',
      'prefer-arrow-callback': 'error',
      'no-useless-concat': 'error',
      'prefer-template': 'error',
      'no-nested-ternary': 'error',
      'no-useless-assignment': 'error', // NEW: Catch unused assignments (ESLint v9)
      'no-object-constructor': 'error', // Disallow new Object() without arguments
      'no-else-return': ['error', { allowElseIf: false }], // Prefer early returns
      'no-multi-assign': 'error', // Disallow chaining assignments
      radix: 'error', // Require radix parameter for parseInt()
      yoda: 'error', // Disallow yoda conditions (`if ("red" === color)`)
      complexity: ['warn', 10], // Warn if function complexity is high
      'max-depth': ['warn', 4], // Warn on deeply nested blocks
      'max-lines-per-function': ['warn', { max: 50, skipBlankLines: true, skipComments: true }], // Warn on long functions
      'max-params': ['warn', 4], // Warn on functions with many parameters
      'no-lonely-if': 'error', // Disallow if statements as the only statement in an else block
      'grouped-accessor-pairs': ['error', 'getBeforeSet'], // Enforce consistency for getters/setters
      'class-methods-use-this': 'error',
      'no-underscore-dangle': 'error',
      'array-callback-return': 'error', // Require a return value in callbacks of map(), filter() and similar
      'no-constructor-return': 'error',
      'no-eval': 'error',
      'no-self-compare': 'error',
      'no-unreachable-loop': 'error', // Disallow loops that can only run once
      '@stylistic/max-len': [
        'error',
        {
          code: MAX_LINE_LENGTH,
          ignoreComments: true
        }
      ],
      '@stylistic/padding-line-between-statements': [
        'error',
        {
          blankLine: 'always',
          prev: 'export',
          next: ['export', 'const']
        },
        {
          blankLine: 'always',
          prev: ['const', 'let', 'var'],
          next: '*'
        },
        {
          blankLine: 'any',
          prev: ['const', 'let', 'var'],
          next: ['const', 'let', 'var']
        },
        {
          blankLine: 'always',
          prev: '*',
          next: ['for', 'if', 'return', 'throw', 'switch', 'try', 'class', 'function']
        }
      ],
      '@stylistic/comma-dangle': ['error', 'never'],
      '@stylistic/indent': [
        'error',
        2,
        {
          offsetTernaryExpressions: true,
          SwitchCase: 1,
          ignoredNodes: ['TSTypeParameterInstantiation', 'FunctionExpression > .params > :matches(Decorator, :not(:first-child))']
        }
      ],
      'sort-imports': [
        'error',
        {
          ignoreCase: false,
          ignoreDeclarationSort: true,
          ignoreMemberSort: false,
          memberSyntaxSortOrder: ['none', 'all', 'multiple', 'single'],
          allowSeparatedGroups: true
        }
      ]
    }
  }
]);
