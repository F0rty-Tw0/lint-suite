import type { OxlintConfig } from 'oxlint';

import {
  STORYBOOK_MAIN_FILES,
  STORYBOOK_STORIES_FILES
} from '../common/file-globs.const.ts';
import { STORYBOOK_PLUGIN } from '../common/js-plugin.const.ts';

/**
 * Storybook rules from `eslint-plugin-storybook` for `.stories` and `.story` files and for `.storybook/main`.
 *
 * Categories: `correctness` off. Enables oxlint's native `import` plugin.
 *
 * Examples: [rules of the `storybook` ESLint preset](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/storybook.md).
 *
 * Rules (`.stories` and `.story` files, `.ts`, `.tsx`, `.js`, `.jsx`, `.mjs` and `.cjs`):
 * - `storybook/await-interactions`: interactions in a `play` function must be awaited.
 * - `storybook/context-in-play-function`: pass the context when calling another story's `play` function.
 * - `storybook/default-exports`: story files must have a default export.
 * - `storybook/hierarchy-separator` (warn): no deprecated hierarchy separators in `title`; use `/`.
 * - `storybook/no-redundant-story-name` (warn): no `name` that only repeats the story's export name.
 * - `storybook/no-renderer-packages`: do not import renderer packages directly in stories.
 * - `storybook/prefer-pascal-case` (warn): story exports use PascalCase.
 * - `storybook/static-csf-properties`: values Storybook reads without running the file, such as `title`, must be static.
 * - `storybook/story-exports`: a story file must export at least one story.
 * - `storybook/use-storybook-expect`: use `expect` from `storybook/test`, `@storybook/test` or `@storybook/jest`.
 * - `storybook/use-storybook-testing-library`: do not import testing-library directly in stories.
 * - `storybook/csf-component` (warn): the default export sets the `component` property.
 * - `storybook/no-stories-of`: no deprecated `storiesOf` API.
 *
 * Rules (`.storybook/main` file):
 * - `storybook/no-uninstalled-addons`: listed addons must be installed and spelled correctly.
 *
 * Turned off (`.stories` and `.story` files):
 * - `import/no-anonymous-default-export`: a story file's default export is its anonymous meta object.
 */
export const storybook: OxlintConfig = {
  categories: { correctness: 'off' },
  plugins: ['import'],
  jsPlugins: [STORYBOOK_PLUGIN],
  overrides: [
    {
      files: STORYBOOK_STORIES_FILES,
      rules: {
        'import/no-anonymous-default-export': 'off',
        'storybook/await-interactions': 'error',
        'storybook/context-in-play-function': 'error',
        'storybook/default-exports': 'error',
        'storybook/hierarchy-separator': 'warn',
        'storybook/no-redundant-story-name': 'warn',
        'storybook/no-renderer-packages': 'error',
        'storybook/prefer-pascal-case': 'warn',
        'storybook/static-csf-properties': 'error',
        'storybook/story-exports': 'error',
        'storybook/use-storybook-expect': 'error',
        'storybook/use-storybook-testing-library': 'error',
        'storybook/csf-component': 'warn',
        'storybook/no-stories-of': 'error'
      }
    },
    {
      files: STORYBOOK_MAIN_FILES,
      rules: {
        'storybook/no-uninstalled-addons': [
          'error',
          { packageJsonLocation: '', ignore: [] }
        ]
      }
    }
  ]
};
