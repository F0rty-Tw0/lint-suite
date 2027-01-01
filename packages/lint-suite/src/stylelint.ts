import { fileURLToPath } from 'node:url';

import bemPattern from '@lint-suite/stylelint-bem-pattern';
import noCommentedOutCode from '@lint-suite/stylelint-no-commented-out-code';
import noUnusedClasses from '@lint-suite/stylelint-no-unused-classes';
import type { Config } from 'stylelint';
import stylelintScss from 'stylelint-scss';

import { inlineStylesSyntax } from './lib/inline-styles.ts';

const standardUrl = import.meta.resolve('stylelint-config-standard');
const standardScssUrl = import.meta.resolve('stylelint-config-standard-scss');
const recessOrderUrl = import.meta.resolve('stylelint-config-recess-order');

/** Files that define the colors: `_tokens.scss`, `theme.css`, `dark-theme.scss`. */
const TOKEN_FILES = '**/{,_,*.,*-,_*.,_*-}{token,tokens,theme,themes,color,colors,palette,palettes}.{css,scss}';

const stylesheetRules: Config = {
  extends: [fileURLToPath(standardUrl), fileURLToPath(standardScssUrl), fileURLToPath(recessOrderUrl)],
  plugins: [...stylelintScss, bemPattern, noCommentedOutCode, noUnusedClasses],
  rules: {
    'selector-class-pattern':
      '^(?:(?:o|c|u|t|s|is|has|_|js|qa)-)?[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*(?:__[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*)?(?:--[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*)?(?:\\[.+\\])?$',
    'lint-suite/bem-pattern': true,
    'no-descending-specificity': null,
    'selector-no-unmatchable': true,
    // A comment that holds a declaration, a rule or an at-rule is reported,
    // and so is a stylesheet with nothing but comments.
    // Bad: // gap: 1px;
    // Good: delete it, or say in words what a reader should know
    'lint-suite/no-commented-out-code': true,
    // A stylesheet class no linked template uses is reported, and so is a class
    // of a global stylesheet that nothing in the workspace names.
    // Bad: .ghost {} used by no template
    // Good: delete it, or use it in a template
    'lint-suite/no-unused-classes': true,
    // A color written out is reported, except in a token file.
    // Bad: color: red; color: #fff; color: rgb(0 0 0 / 50%);
    // Good: color: var(--app-color-text);
    'color-named': 'never',
    'color-no-hex': true,
    'function-disallowed-list': ['/^(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)$/i']
  }
};

/**
 * Stylelint config for `.css` and `.scss` files and the inline `styles` of Angular components in `.ts` files:
 * standard rules, recess property order and BEM class names.
 *
 * Extends: [stylelint-config-standard](https://github.com/stylelint/stylelint-config-standard),
 * [stylelint-config-standard-scss](https://github.com/stylelint-scss/stylelint-config-standard-scss) and
 * [stylelint-config-recess-order](https://github.com/stormwarning/stylelint-config-recess-order).
 *
 * [All rules with examples](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/stylelint.md).
 *
 * Rules:
 * - `selector-class-pattern`: class names are hyphen-separated words in BEM shape (`block__element--modifier`), with an
 *   optional namespace prefix such as `c-`, `u-`, `is-`, `has-` or `js-`.
 * - `lint-suite/bem-pattern`: the styles of a component only use the BEM block named after their file, and their custom
 *   properties start with `--<block>-`; `--mdc` and `--sys` custom properties are ignored.
 * - `selector-no-unmatchable`: no selectors that can never match an element.
 * - `lint-suite/no-commented-out-code`: no comment that holds code, and no stylesheet with nothing but comments.
 * - `lint-suite/no-unused-classes`: no class that no linked template of the stylesheet uses and, in a global stylesheet,
 *   none that nothing in the workspace names; inline styles are not checked.
 * - `color-named`, `color-no-hex` and `function-disallowed-list`: no color names, no hex colors and no color functions
 *   such as `rgb()`, `hsl()` and `oklch()`. Use a custom property. Files that define the colors are not checked: their
 *   name is or ends in `token`, `theme`, `color` or `palette`, also in the plural, such as `_tokens.scss` and
 *   `dark-theme.scss`.
 *
 * Disable comments: a `stylelint-disable` comment names its rules, gives a reason after `--` and hides a problem.
 *
 * Turned off:
 * - `no-descending-specificity`: selectors may come after higher-specificity selectors for the same element.
 */
export const stylelint: Config = {
  // Stylelint resolves config for cwd when picking a formatter; without a
  // top-level `rules` an overrides-only config fails with "No rules found".
  rules: {},
  reportDescriptionlessDisables: true,
  reportNeedlessDisables: true,
  reportUnscopedDisables: true,
  overrides: [
    {
      files: ['**/*.scss', '**/*.css'],
      ...stylesheetRules
    },
    {
      ...stylesheetRules,
      files: ['**/*.ts'],
      customSyntax: inlineStylesSyntax,
      rules: {
        ...stylesheetRules.rules,
        // It would read the `.ts` file itself as the template.
        'lint-suite/no-unused-classes': null
      }
    },
    {
      files: [TOKEN_FILES],
      rules: {
        'color-named': null,
        'color-no-hex': null,
        'function-disallowed-list': null
      }
    }
  ]
};
