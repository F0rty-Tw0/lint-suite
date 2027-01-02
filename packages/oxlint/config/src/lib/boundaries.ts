import { BOUNDARY_ELEMENTS, BOUNDARY_FILES, BOUNDARY_POLICIES } from '@lint-suite/rule-internals/common/boundaries.const.ts';
import { BOUNDARIES_FILES, STORIES_FILES } from '@lint-suite/rule-internals/common/file-globs.const.ts';
import { LAYER_FETCH } from '@lint-suite/rule-internals/common/layer-fetch.const.ts';
import { OUTSIDE_FILES, PURE_LAYER_FILES } from '@lint-suite/rule-internals/common/layer-files.const.ts';
import { PROJECT_CONSTRAINTS } from '@lint-suite/rule-internals/common/project-constraints.const.ts';
import { workspaceRoot } from '@lint-suite/rule-internals/workspace-root.ts';
import type { DummyRuleMap, OxlintConfig } from 'oxlint';

import {
  BOUNDARIES_PLUGIN,
  LOCAL_PLUGIN,
  MEANINGFUL_BARREL_PLUGIN,
  MODULAR_BOUNDARIES_PLUGIN,
  NO_CROSS_SLICE_IMPORT_PLUGIN
} from '../common/js-plugin.const.ts';

const resolver = { typescript: { alwaysTryTypes: true } };
const rules: DummyRuleMap = {
  'modular-boundaries/modular-boundaries': ['error', { depConstraints: PROJECT_CONSTRAINTS }],
  'no-cross-slice-import/no-cross-slice-import': 'error',
  'meaningful-barrel/meaningful-barrel': 'error',
  'boundaries/dependencies': [
    'error',
    {
      default: 'disallow',
      message: '{{to.element.types}} is not allowed to be imported in {{from.element.types}}',
      policies: BOUNDARY_POLICIES
    }
  ],
  'local/barrel-layers': ['error', { policies: BOUNDARY_POLICIES }],
  'local/file-kind-placement': 'error',
  'local/layer-packages': 'error'
};

/**
 * Import boundaries for `.js`, `.jsx`, `.ts`, `.tsx`, `.cts` and `.mts` files: `boundaries` checks imports between
 * feature layers, `modular-boundaries` checks imports between workspace projects by tag, `no-cross-slice-import` checks
 * imports between feature slices and their APIs, `meaningful-barrel` checks that a barrel hides something.
 *
 * Categories: `correctness` off. Settings: the workspace root, from which layers are found; the layer element types
 * `feature`, `ui`, `domain-logic`, `data-access`, `utils`, `common`, `config` and `test` (matched by folder name); the file
 * categories for barrels, stubs and test files; and the TypeScript import resolver.
 *
 * Examples: [rules of the `boundaries` ESLint preset](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/boundaries.md).
 *
 * Rules:
 * - `modular-boundaries/modular-boundaries`: workspace projects import each other only as their tags allow. `type:lib` and
 *   `type:app` may import only `type:lib`; `layer:frontend` and `layer:backend` may import their own layer and
 *   `layer:shared`; `layer:shared` may import only itself. Untagged projects may import anything.
 * - `no-cross-slice-import/no-cross-slice-import`: a feature slice (a folder with layer folders, beside another one in `src/` or
 *   `src/app/`) imports another slice only through its API, `<slice>/api/index.ts`, in no circle, and never `shell/`. The API
 *   only re-exports names of its own slice, one by one. In `src/lib/`, no two slices import each other.
 * - `meaningful-barrel/meaningful-barrel`: a barrel gathers two or more files and names what it exports. The root barrel of a
 *   project and the API of a slice are always allowed.
 * - `boundaries/dependencies`: imports flow one way and anything not listed is disallowed. `feature` may import `ui` and
 *   `domain-logic`; `domain-logic` may import `data-access`; every layer may import its own type and `common`; every
 *   layer except `common` may import `utils`; `feature`, `domain-logic` and `data-access` may import `config`. Only test
 *   code may import from `test`, and a barrel exports no stub, no mock and nothing below `test`.
 * - `local/barrel-layers`: the same layer rules for a name that comes through a barrel, also through the API of a slice: the
 *   file that declares it decides.
 * - `local/layer-packages`: app-wide services from npm, such as `Router`, `TranslocoService` or `FastifyRequest`, stay in their
 *   layers, and `Store` of NGXS is imported only in `*.state.service.ts`.
 * - `local/file-kind-placement`: a file kind sits in its layer folder, `order.guard.ts` in `feature/` for example. A file
 *   outside the layer folders and a test file are not checked.
 * - `eslint/no-restricted-globals`: no `fetch` in `feature/`, `domain-logic/`, `ui/`, `utils/` and `common/` below `src/`;
 *   call it in `data-access/` or `config/`.
 *
 * Turned off:
 * - `boundaries/dependencies` and `local/barrel-layers` in `.stories.ts` files.
 * - `eslint/no-restricted-globals` in tests, stories, stubs, mocks, and below `data-access/` and `config/`.
 */
export const boundaries: OxlintConfig = {
  categories: { correctness: 'off' },
  jsPlugins: [BOUNDARIES_PLUGIN, LOCAL_PLUGIN, MEANINGFUL_BARREL_PLUGIN, MODULAR_BOUNDARIES_PLUGIN, NO_CROSS_SLICE_IMPORT_PLUGIN],
  settings: {
    'boundaries/root-path': workspaceRoot(process.cwd()),
    'boundaries/elements': BOUNDARY_ELEMENTS,
    'boundaries/files': BOUNDARY_FILES,
    'import/resolver': resolver
  },
  overrides: [
    { files: BOUNDARIES_FILES, rules },
    { files: PURE_LAYER_FILES, rules: { 'eslint/no-restricted-globals': ['error', LAYER_FETCH] } },
    { files: OUTSIDE_FILES, rules: { 'eslint/no-restricted-globals': 'off' } },
    { files: STORIES_FILES, rules: { 'boundaries/dependencies': 'off', 'local/barrel-layers': 'off' } }
  ]
};
