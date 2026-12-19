import { fileURLToPath } from 'node:url';

import bemPattern from '@lint-suite/stylelint-bem-pattern';
import noUnusedClasses from '@lint-suite/stylelint-no-unused-classes';
import type { Config } from 'stylelint';
import stylelintScss from 'stylelint-scss';

const resolveConfig = (specifier: string): string => {
  const url = import.meta.resolve(specifier);

  return fileURLToPath(url);
};

const stylesheetRules: Config = {
  extends: [
    resolveConfig('stylelint-config-standard'),
    resolveConfig('stylelint-config-standard-scss'),
    resolveConfig('stylelint-config-recess-order')
  ],
  plugins: [...stylelintScss, bemPattern, noUnusedClasses],
  rules: {
    'selector-class-pattern':
      '^(?:(?:o|c|u|t|s|is|has|_|js|qa)-)?[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*(?:__[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*)?(?:--[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*)?(?:\\[.+\\])?$',
    'lint-suite/bem-pattern': true,
    'no-descending-specificity': null,
    'selector-no-unmatchable': true,
    // A stylesheet class no linked template uses is reported.
    // Bad: .ghost {} used by no template
    // Good: delete it, or use it in a template
    'lint-suite/no-unused-classes': true
  }
};

/**
 * Stylelint config for `.css` and `.scss` files: standard rules, recess property order and BEM class names.
 *
 * Extends: [stylelint-config-standard](https://github.com/stylelint/stylelint-config-standard),
 * [stylelint-config-standard-scss](https://github.com/stylelint-scss/stylelint-config-standard-scss) and
 * [stylelint-config-recess-order](https://github.com/stormwarning/stylelint-config-recess-order) (upstream rules not listed).
 *
 * Rules:
 * - `selector-class-pattern`: class names are hyphen-separated words in BEM shape (`block__element--modifier`), with an
 *   optional namespace prefix such as `c-`, `u-`, `is-`, `has-` or `js-`.
 * - `lint-suite/bem-pattern`: a component stylesheet only styles the BEM block named after its file, and its custom
 *   properties start with `--<block>-`; `--mdc` and `--sys` custom properties are ignored.
 * - `selector-no-unmatchable`: no selectors that can never match an element.
 * - `lint-suite/no-unused-classes`: a stylesheet class that no linked template uses.
 *
 * Turned off:
 * - `no-descending-specificity`: selectors may come after higher-specificity selectors for the same element.
 */
export const stylelint: Config = {
  // Stylelint resolves config for cwd when picking a formatter; without a
  // top-level `rules` an overrides-only config fails with "No rules found".
  rules: {},
  overrides: [
    {
      files: ['**/*.scss', '**/*.css'],
      ...stylesheetRules
    }
  ]
};
