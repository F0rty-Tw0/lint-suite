import { BOUNDARY_ELEMENTS, BOUNDARY_FILES, BOUNDARY_POLICIES } from '@lint-suite/rule-internals/common/boundaries.const.ts';
import { workspaceRoot } from '@lint-suite/rule-internals/workspace-root.ts';
import type { DummyRuleMap, OxlintConfig } from 'oxlint';

import { BOUNDARIES_FILES, STORIES_FILES } from '../common/file-globs.const.ts';
import { BOUNDARIES_PLUGIN, LOCAL_PLUGIN, MODULAR_BOUNDARIES_PLUGIN } from '../common/js-plugin.const.ts';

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
      message: '{{to.element.types}} is not allowed to be imported in {{from.element.types}}',
      policies: BOUNDARY_POLICIES
    }
  ],
  'local/file-kind-placement': 'error'
};

/**
 * Import boundaries for `.js`, `.jsx`, `.ts`, `.tsx`, `.cts` and `.mts` files: `boundaries` checks imports between
 * feature layers, `modular-boundaries` checks imports between workspace projects by tag.
 *
 * Categories: `correctness` off. Settings: the workspace root, from which layers are found; the layer element types
 * `feature`, `ui`, `domain-logic`, `data-access`, `utils`, `common`, `config` and `test` (matched by folder name); the file
 * categories for barrels, stubs and test files; and the TypeScript import resolver.
 *
 * Examples: [rules of the `boundaries` ESLint preset](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/boundaries.md).
 *
 * Rules:
 * - `modular-boundaries/modular-boundaries`: workspace projects import each other only as their tags allow; `type:lib`
 *   and `type:app` projects must not import a `type:app` project.
 * - `boundaries/dependencies`: imports flow one way and anything not listed is disallowed. `feature` may import `ui` and
 *   `domain-logic`; `domain-logic` may import `data-access`; every layer may import its own type and `common`; every
 *   layer except `common` may import `utils`; `feature`, `domain-logic` and `data-access` may import `config`. Only test
 *   code may import from `test`, and a barrel exports no stub, no mock and nothing below `test`.
 * - `local/file-kind-placement`: a file kind sits in its layer folder, `order.guard.ts` in `feature/` for example. A file
 *   outside the layer folders and a test file are not checked.
 *
 * Turned off:
 * - `boundaries/dependencies` in `.stories.ts` files.
 */
export const boundaries: OxlintConfig = {
  categories: { correctness: 'off' },
  jsPlugins: [BOUNDARIES_PLUGIN, LOCAL_PLUGIN, MODULAR_BOUNDARIES_PLUGIN],
  settings: {
    'boundaries/root-path': workspaceRoot(process.cwd()),
    'boundaries/elements': BOUNDARY_ELEMENTS,
    'boundaries/files': BOUNDARY_FILES,
    'import/resolver': resolver
  },
  overrides: [
    { files: BOUNDARIES_FILES, rules },
    { files: STORIES_FILES, rules: { 'boundaries/dependencies': 'off' } }
  ]
};
