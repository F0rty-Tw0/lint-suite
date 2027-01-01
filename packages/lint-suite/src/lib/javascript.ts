import js from '@eslint/js';
import { JS_FILES } from '@lint-suite/rule-internals/common/file-globs.const.ts';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/**
 * JavaScript rules for `.js`, `.jsx`, `.cjs` and `.mjs` files, with browser and Node globals; `.cjs` allows a top-level
 * `return`.
 *
 * Extends: [`@eslint/js` `recommended`](https://eslint.org/docs/latest/rules).
 *
 * [All rules with examples](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/javascript.md).
 *
 * Rules:
 * - `no-unused-expressions`: no expression statements that have no effect.
 * - `no-array-constructor`: use `[]` instead of `new Array()`.
 * - `no-empty-function`: no empty functions.
 * - `prefer-rest-params`: use rest parameters instead of `arguments`.
 * - `prefer-spread`: use spread instead of `.apply()`.
 * - `no-var`: use `let` or `const` instead of `var`.
 * - `prefer-const`: use `const` for variables never reassigned; a destructuring is flagged only if all its names could be.
 */
export const javascript = defineConfig(
  {
    files: JS_FILES,
    extends: [js.configs.recommended],
    // Parser and plugin stay so consumer @typescript-eslint/* rules set without `files` still run on JS.
    plugins: { '@typescript-eslint': tseslint.plugin },
    languageOptions: {
      parser: tseslint.parser,
      globals: { ...globals.browser, ...globals.node }
    },
    rules: {
      'no-unused-expressions': 'error',
      'no-array-constructor': 'error',
      'no-empty-function': 'error',
      'prefer-rest-params': 'error',
      'prefer-spread': 'error',
      'no-var': 'error',
      'prefer-const': ['error', { destructuring: 'all' }]
    }
  },
  {
    files: ['**/*.cjs'],
    languageOptions: {
      parserOptions: { ecmaFeatures: { globalReturn: true } }
    }
  }
);
