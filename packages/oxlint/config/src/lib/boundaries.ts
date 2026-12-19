import type { DummyRuleMap, OxlintConfig } from 'oxlint';

import { BOUNDARIES_FILES, STORIES_FILES } from '../common/file-globs.const.ts';
import {
  BOUNDARIES_PLUGIN,
  MODULAR_BOUNDARIES_PLUGIN
} from '../common/js-plugin.const.ts';

const elements = [
  { type: 'feature', pattern: '**/feature/**' },
  { type: 'data-access', pattern: '**/data-access/**' },
  { type: 'domain-logic', pattern: '**/domain-logic/**' },
  { type: 'ui', pattern: '**/ui/**' },
  { type: 'common', pattern: '**/common/**' },
  { type: 'utils', pattern: '**/utils/**' }
];
const resolver = { typescript: { alwaysTryTypes: true } };
const rules: DummyRuleMap = {
  'modular-boundaries/modular-boundaries': [
    'error',
    {
      depConstraints: [
        { sourceTag: 'type:lib', notDependOnLibsWithTags: ['type:app'] },
        { sourceTag: 'type:app', notDependOnLibsWithTags: ['type:app'] },
        { sourceTag: '*', onlyDependOnLibsWithTags: ['*'] }
      ]
    }
  ],
  'boundaries/dependencies': [
    'error',
    {
      default: 'disallow',
      message:
        '{{to.element.types}} is not allowed to be imported in {{from.element.types}}',
      policies: [
        {
          from: { element: { type: 'feature' } },
          allow: [
            { to: { element: { type: 'feature' } } },
            { to: { element: { type: 'ui' } } },
            { to: { element: { type: 'domain-logic' } } },
            { to: { element: { type: 'utils' } } },
            { to: { element: { type: 'common' } } }
          ]
        },
        {
          from: { element: { type: 'domain-logic' } },
          allow: [
            { to: { element: { type: 'domain-logic' } } },
            { to: { element: { type: 'data-access' } } },
            { to: { element: { type: 'utils' } } },
            { to: { element: { type: 'common' } } }
          ]
        },
        {
          from: { element: { type: 'data-access' } },
          allow: [
            { to: { element: { type: 'data-access' } } },
            { to: { element: { type: 'utils' } } },
            { to: { element: { type: 'common' } } }
          ]
        },
        {
          from: { element: { type: 'ui' } },
          allow: [
            { to: { element: { type: 'ui' } } },
            { to: { element: { type: 'utils' } } },
            { to: { element: { type: 'common' } } }
          ]
        },
        {
          from: { element: { type: 'utils' } },
          allow: [
            { to: { element: { type: 'utils' } } },
            { to: { element: { type: 'common' } } }
          ]
        },
        {
          from: { element: { type: 'common' } },
          allow: [{ to: { element: { type: 'common' } } }]
        }
      ]
    }
  ]
};

/**
 * Import boundaries for `.js`, `.jsx`, `.ts`, `.tsx`, `.cts` and `.mts` files: `boundaries` checks imports between
 * feature layers, `modular-boundaries` checks imports between workspace projects by tag.
 *
 * Categories: `correctness` off. Settings: the layer element types `feature`, `ui`, `domain-logic`, `data-access`,
 * `utils` and `common` (matched by folder name) and the TypeScript import resolver.
 *
 * Examples: [rules of the `boundaries` ESLint preset](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/boundaries.md).
 *
 * Rules:
 * - `modular-boundaries/modular-boundaries`: workspace projects import each other only as their tags allow; `type:lib`
 *   and `type:app` projects must not import a `type:app` project.
 * - `boundaries/dependencies`: imports flow one way and anything not listed is disallowed. `feature` may import `ui` and
 *   `domain-logic`; `domain-logic` may import `data-access`; every layer may import its own type and `common`; every
 *   layer except `common` may import `utils`.
 *
 * Turned off:
 * - `boundaries/dependencies` in `.stories.ts` files.
 */
export const boundaries: OxlintConfig = {
  categories: { correctness: 'off' },
  jsPlugins: [BOUNDARIES_PLUGIN, MODULAR_BOUNDARIES_PLUGIN],
  settings: { 'boundaries/elements': elements, 'import/resolver': resolver },
  overrides: [
    { files: BOUNDARIES_FILES, rules },
    { files: STORIES_FILES, rules: { 'boundaries/dependencies': 'off' } }
  ]
};
