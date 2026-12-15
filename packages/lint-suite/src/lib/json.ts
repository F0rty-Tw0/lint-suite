import jsonPlugin from '@eslint/json';
import { defineConfig } from 'eslint/config';

/**
 * JSON linting for `.json` files. Config files that allow comments (`tsconfig*.json`, `jsconfig*.json`, `.vscode/`,
 * devcontainer, `angular.json`, `.oxlintrc.json`) are parsed as JSONC, trailing commas allowed.
 *
 * Extends: [@eslint/json `recommended`](https://github.com/eslint/json#readme) (upstream rules not listed).
 *
 * No rules of its own.
 */
export const json = defineConfig([
  {
    plugins: { json: jsonPlugin }
  },
  {
    files: ['**/*.json'],
    language: 'json/json',
    extends: [jsonPlugin.configs.recommended]
  },
  {
    files: [
      '**/tsconfig*.json',
      '**/jsconfig*.json',
      '**/.vscode/*.json',
      '**/.devcontainer.json',
      '**/.devcontainer/**/devcontainer.json',
      '**/angular.json',
      '**/.oxlintrc.json'
    ],
    language: 'json/jsonc',
    languageOptions: { allowTrailingCommas: true }
  }
]);
