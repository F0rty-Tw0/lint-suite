import { defineConfig } from 'eslint/config';
import storybookEslint from 'eslint-plugin-storybook';

/**
 * Storybook rules for story files (`*.stories.*`, `*.story.*`) and `.storybook/main.*`.
 *
 * Extends: [eslint-plugin-storybook `flat/recommended`](https://storybook.js.org/docs/configure/integration/eslint-plugin).
 *
 * [All rules with examples](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/storybook.md).
 *
 * Rules for story files:
 * - `storybook/csf-component` (warn): the story file's default export sets the `component` property.
 * - `storybook/no-stories-of`: no deprecated `storiesOf` API.
 *
 * Rules for `.storybook/main.*`:
 * - `storybook/no-uninstalled-addons`: every listed addon must be installed and spelled correctly.
 */
export const storybook = defineConfig([
  storybookEslint.configs['flat/recommended'],
  {
    files: [
      '**/*.stories.@(ts|tsx|js|jsx|mjs|cjs)',
      '**/*.story.@(ts|tsx|js|jsx|mjs|cjs)'
    ],
    rules: {
      'storybook/csf-component': 'warn', // Ensure component property is set
      'storybook/no-stories-of': 'error' // Prevent deprecated storiesOf API
    }
  },
  {
    files: ['**/.storybook/main.@(js|cjs|mjs|ts|mts|cts)'],
    rules: {
      'storybook/no-uninstalled-addons': 'error'
    }
  }
]);
