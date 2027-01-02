import jsonPlugin from '@eslint/json';
import meaningfulBarrelPlugin from '@lint-suite/eslint-meaningful-barrel';
import modularBoundariesPlugin from '@lint-suite/eslint-modular-boundaries';
import noCrossSliceImportPlugin from '@lint-suite/eslint-no-cross-slice-import';
import { BOUNDARY_ELEMENTS, BOUNDARY_FILES, BOUNDARY_POLICIES } from '@lint-suite/rule-internals/common/boundaries.const.ts';
import { BOUNDARIES_FILES, STORIES_FILES } from '@lint-suite/rule-internals/common/file-globs.const.ts';
import { PROJECT_CONSTRAINTS } from '@lint-suite/rule-internals/common/project-constraints.const.ts';
import { workspaceRoot } from '@lint-suite/rule-internals/workspace-root.ts';
import { defineConfig } from 'eslint/config';
import boundariesPlugin from 'eslint-plugin-boundaries';

import { boundariesLayers } from './boundaries-layers.ts';
import { localPlugin } from './typescript-local-plugin.ts';

/**
 * Import boundaries between workspace projects and between feature-module layers (folders `feature/`, `ui/`,
 * `domain-logic/`, `data-access/`, `utils/`, `common/`, `config/`, `test/`) in JS and TS files; also checks each project's
 * `package.json`. Layers are found from the workspace root, so a run in a project folder reports the same.
 *
 * Extends: [eslint-plugin-boundaries `recommended`](https://github.com/javierbrea/eslint-plugin-boundaries#readme).
 *
 * [All rules with examples](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/boundaries.md).
 *
 * Rules:
 * - `modular-boundaries/modular-boundaries`: which workspace project may import which, by tag. Untagged projects may import
 *   anything, and a tag that looks like a typo of a tag below is reported:
 *   - `type:lib` and `type:app` may import only `type:lib`.
 *   - `layer:frontend` may import `layer:frontend` and `layer:shared`; `layer:backend` may import `layer:backend` and
 *     `layer:shared`; `layer:shared` may import only `layer:shared`.
 * - `no-cross-slice-import/no-cross-slice-import`: a feature slice (a folder with layer folders, beside another one in `src/` or
 *   `src/app/`) imports another slice only through its API, `<slice>/api/index.ts`, in no circle, and never `shell/`. The API
 *   only re-exports names of its own slice, one by one. In `src/lib/`, no two slices import each other.
 * - `meaningful-barrel/meaningful-barrel`: a barrel gathers two or more files and names what it exports. The root barrel of a
 *   project and the API of a slice are always allowed.
 * - `boundaries/dependencies`: layer imports flow one way; anything not listed is disallowed:
 *   - `feature` may import feature, ui, domain-logic, utils, common, config.
 *   - `domain-logic` may import domain-logic, data-access, utils, common, config.
 *   - `data-access` may import data-access, utils, common, config.
 *   - `ui` may import ui, utils, common.
 *   - `utils` may import utils, common; `common` may import only common.
 *   - `config` (also `configs`) may import every layer except test.
 *   - `test` may import every layer; only test files, stubs, mocks and test setup may import test.
 *   - A barrel (`index.ts`) outside `test` exports no stub, no mock and nothing below `test`.
 * - `local/barrel-layers`: the same layer rules for a name that comes through a barrel, such as `@shop/core` or the API of a
 *   slice: the file that declares it decides.
 * - `local/layer-packages`: app-wide services from npm stay in their layers: `Router` and `TranslocoService` in `feature` and
 *   `domain-logic`, `ActivatedRoute`, `FastifyRequest` and `FastifyReply` in `feature`. `Store` of NGXS is imported only in
 *   `*.state.service.ts`.
 * - `local/file-kind-placement`: a file kind sits in its layer folder, `order.guard.ts` in `feature/` for example. A file
 *   outside the layer folders and a test file are not checked. Its option `filesWithoutLayer` reports files in no layer,
 *   except the API of a slice.
 *
 * Rules for files in a layer folder below `src/`, except tests, stories and `config/`:
 * - `@typescript-eslint/no-restricted-imports`: Angular's `HttpClient` and Node's file, HTTP and SQLite modules are imported
 *   only in `data-access/`. Type imports are allowed. `env` from `node:process` follows the rule for `process.env`.
 * - `no-restricted-globals`: the global `fetch` is called only in `data-access/`.
 * - `no-restricted-properties`: `process.env` is read only in `*.schema.ts` and `config/`. Not checked in a `utils/` or
 *   `common/` folder that is in no other layer folder.
 *
 * Rules for `package.json`:
 * - `modular-boundaries/dependency-checks`: a project's `package.json` dependencies stay in step with its imports, the
 *   installed packages and the pnpm catalogs.
 *
 * Turned off in `*.stories.ts`:
 * - `boundaries/dependencies` and `local/barrel-layers`: stories may import across layers.
 */
export const boundaries = defineConfig([
  {
    files: BOUNDARIES_FILES,
    plugins: {
      boundaries: boundariesPlugin,
      local: localPlugin,
      'meaningful-barrel': meaningfulBarrelPlugin,
      'modular-boundaries': modularBoundariesPlugin,
      'no-cross-slice-import': noCrossSliceImportPlugin
    },
    settings: {
      // The patterns match paths below this folder. The default is the working directory, which hides the layers of a
      // project linted from its own folder.
      'boundaries/root-path': workspaceRoot(process.cwd()),
      'boundaries/elements': BOUNDARY_ELEMENTS,
      'boundaries/files': BOUNDARY_FILES,
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true
        }
      }
    },
    rules: {
      // Projects tagged type:app are leaves; frontend and backend meet only in
      // layer:shared.
      // Bad: libs/ui (type:lib) imports apps/web (type:app)
      // Good: move the shared code from apps/web into a type:lib project
      'modular-boundaries/modular-boundaries': ['error', { depConstraints: PROJECT_CONSTRAINTS }],
      // The kind in a file name decides its layer folder.
      // Bad: data-access/order.guard.ts   Good: feature/order.guard.ts
      'local/file-kind-placement': 'error',
      // A barrel does not hide the layer of a file.
      // Bad: ui/ imports OrderService from @shop/core   Good: feature/ injects it and passes the value in
      'local/barrel-layers': ['error', { policies: BOUNDARY_POLICIES }],
      // App-wide services from npm have their layers too.
      // Bad: ui/ imports Router   Good: ui/ has an output, feature/ navigates
      'local/layer-packages': 'error',
      // Feature slices side by side in src/ import each other only through their API.
      // Bad: orders/ imports ../../books/domain-logic/is-long-book
      // Good: books/api/index.ts exports it and orders/ imports ../../books/api, or move the shared type to common/
      'no-cross-slice-import/no-cross-slice-import': 'error',
      // A barrel that hides nothing only adds a file. The root barrel of a project is exempt.
      // Bad: export * from './total'   Good: export { total } from './total', next to a second file
      'meaningful-barrel/meaningful-barrel': 'error',
      ...boundariesPlugin.configs.recommended.rules,
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          message: '{{to.element.types}} is not allowed to be imported in {{from.element.types}}',
          policies: BOUNDARY_POLICIES
        }
      ]
    }
  },
  {
    // Registers json itself: boundaries is exported and used without the json preset.
    files: ['**/package.json'],
    language: 'json/json',
    plugins: {
      json: jsonPlugin,
      'modular-boundaries': modularBoundariesPlugin
    },
    rules: {
      'modular-boundaries/dependency-checks': 'error'
    }
  },
  ...boundariesLayers,
  {
    files: STORIES_FILES,
    rules: {
      'boundaries/dependencies': 'off',
      'local/barrel-layers': 'off'
    }
  }
]);
