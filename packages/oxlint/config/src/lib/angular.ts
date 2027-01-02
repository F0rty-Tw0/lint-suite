import {
  DEV_MODE_RESTRICTIONS,
  ROUTE_FUNCTION_RESTRICTION
} from '@lint-suite/rule-internals/common/angular-app-restrictions.const.ts';
import {
  BROWSER_GLOBAL_FILES,
  GUARD_FILES,
  OUTSIDE_FEATURE_FILES,
  TEST_FILES
} from '@lint-suite/rule-internals/common/angular-files.const.ts';
import {
  ANGULAR_RESTRICTIONS,
  BROWSER_GLOBAL_RESTRICTIONS,
  GUARD_TYPE_RESTRICTIONS
} from '@lint-suite/rule-internals/common/angular-restrictions.const.ts';
import { ACTION_FILES } from '@lint-suite/rule-internals/common/file-globs.const.ts';
import { LAYER_FETCH } from '@lint-suite/rule-internals/common/layer-fetch.const.ts';
import { ACTION_RESTRICTIONS, TYPESCRIPT_RESTRICTIONS } from '@lint-suite/rule-internals/common/restricted-syntax.const.ts';
import { TEST_CODE_FILES } from '@lint-suite/rule-internals/common/test-folder.const.ts';
import globals from 'globals';
import type { OxlintConfig } from 'oxlint';

import { ANGULAR_FILES, ANGULAR_SOURCE_FILES, ANGULAR_TEST_FILES, ROUTES_FILES } from '../common/file-globs.const.ts';
import { ANGULAR_ESLINT_PLUGIN, ESLINT_JS_PLUGIN, LOCAL_PLUGIN, NO_UNUSED_ANGULAR_FIELDS_PLUGIN } from '../common/js-plugin.const.ts';
import { LAYER_BROWSER_FILES, OUTSIDE_TS_FILES, PURE_LAYER_TS_FILES, UNRESTRICTED_FILES } from '../common/layer-globs.const.ts';
import { toOxlintGlobals } from '../utils/oxlint-globals.util.ts';

// A later override replaces the list of an earlier one, so each list repeats the entries of `typescript` and `boundaries`.
const SYNTAX_RESTRICTIONS = [...ANGULAR_RESTRICTIONS, ...DEV_MODE_RESTRICTIONS];
const LAYER_GLOBALS = [...BROWSER_GLOBAL_RESTRICTIONS, ...LAYER_FETCH.globals];

const environment = { ...globals.browser, ...globals.es2025, ...globals.node };

/**
 * Angular rules from `@angular-eslint/eslint-plugin` for every `.ts` file, with browser, ES2025 and Node globals.
 * Rules that need type information are not included.
 *
 * Categories: `correctness` off. Put `vitest` after this preset: both set `eslint-js/no-restricted-syntax` for test files,
 * and the last one counts.
 *
 * Examples: [rules of the `angular` ESLint preset](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/angular.md).
 *
 * Rules (`.ts` files):
 * - `@angular-eslint/contextual-lifecycle`: lifecycle methods only in a class type where Angular calls them.
 * - `@angular-eslint/no-empty-lifecycle-method`: no empty lifecycle methods.
 * - `@angular-eslint/no-input-rename`: input bindings must not be aliased.
 * - `@angular-eslint/no-inputs-metadata-property`: no `inputs` metadata property.
 * - `@angular-eslint/no-output-native`: outputs, aliases included, must not use standard DOM event names.
 * - `@angular-eslint/no-output-on-prefix`: outputs, aliases included, must not be named `on` or start with it.
 * - `@angular-eslint/no-output-rename`: output bindings must not be aliased.
 * - `@angular-eslint/no-outputs-metadata-property`: no `outputs` metadata property.
 * - `@angular-eslint/prefer-inject`: use `inject()` instead of constructor parameter injection.
 * - `@angular-eslint/prefer-on-push-component-change-detection`: components must not opt out of `OnPush` change detection;
 *   setting `OnPush` explicitly is allowed.
 * - `@angular-eslint/prefer-standalone`: components, directives and pipes must not opt out of standalone.
 * - `@angular-eslint/use-pipe-transform-interface`: pipes must implement `PipeTransform`.
 * - `@angular-eslint/use-lifecycle-interface` (warn): a class with lifecycle methods must implement the matching interfaces.
 * - `@angular-eslint/prefer-signals`: use readonly signals instead of `@Input()`, `@ViewChild()` and other legacy decorators;
 *   signal properties must be `readonly`.
 * - `@angular-eslint/use-injectable-provided-in`: injectables must set `providedIn` (not `null`), so they are tree-shakable.
 * - `@angular-eslint/prefer-service-decorator`: `@Service()` instead of `@Injectable({ providedIn: 'root' })`; needs
 *   Angular v22.
 * - `@angular-eslint/prefer-signal-model`: use `model()` instead of an `input` and `output` pair for two-way bindings.
 * - `@angular-eslint/prefer-host-metadata-property`: use the `host` metadata property instead of `@HostBinding` and
 *   `@HostListener`.
 * - `@angular-eslint/no-implicit-take-until-destroyed`: `takeUntilDestroyed()` outside an injection context must get an
 *   explicit `DestroyRef`.
 * - `@angular-eslint/no-async-lifecycle-method`: lifecycle methods must not be `async`; Angular does not wait for them.
 * - `@angular-eslint/prefer-output-readonly` (warn): `@Output`, `OutputEmitterRef` and `OutputRef` fields must be `readonly`.
 * - `@angular-eslint/prefer-output-emitter-ref` (warn): use `output()` (`OutputEmitterRef`) instead of `@Output()`.
 * - `@angular-eslint/sort-lifecycle-methods` (warn): declare lifecycle methods in the order Angular runs them.
 * - `@angular-eslint/computed-must-return`: `computed()` callbacks must return a value.
 * - `@angular-eslint/no-global-document`: use `inject(DOCUMENT)` instead of the global `document` in Angular classes.
 * - `@angular-eslint/no-duplicates-in-metadata-arrays`: no duplicate entries in metadata arrays such as `imports`.
 * - `@angular-eslint/no-lifecycle-call`: no explicit calls to lifecycle methods.
 * - `@angular-eslint/require-lifecycle-on-prototype`: lifecycle methods must be defined on the prototype, not assigned on
 *   the instance.
 * - `@angular-eslint/relative-url-prefix`: relative URLs such as `templateUrl` must start with `./` or `../`.
 * - `@angular-eslint/use-component-selector`: components must declare a `selector`.
 * - `@angular-eslint/inject-at-top`: `inject()` fields stand before every other field.
 * - `@angular-eslint/no-queries-metadata-property`: no `queries` in the metadata; use `viewChild()` and the like.
 * - `@angular-eslint/no-pipe-impure`: no `pure: false`; such a pipe runs at every change detection.
 * - `@angular-eslint/use-component-view-encapsulation`: no `ViewEncapsulation.None`, which makes the styles global.
 * - `@angular-eslint/consistent-component-styles`: one style is `styleUrl` or a `styles` string, not a list.
 * - `@angular-eslint/no-forward-ref`: no `forwardRef()`; put the two classes in an order that works.
 * - `@angular-eslint/component-max-inline-declarations`: an inline template or inline styles have at most 3 lines, animations 15.
 * - `local/component-folder`: a component with a template or style file of the same name has a folder of its own, with the
 *   name of its file.
 * - `local/no-public-writable-signal`: a service keeps its writable signals and resources private.
 * - `local/no-component-tag-query`: no `querySelector`, `closest` and the like with the tag of another component.
 * - `eslint-js/no-restricted-syntax`: `handleError` of an `ErrorHandler` takes `unknown`; inputs, outputs and models
 *   stand after `inject()` and before the other fields; no field after the constructor; no `catchError` in the pipe of a
 *   `toSignal` read, use `rxResource`. Below `src/`, except in tests and stories, `developmentMode` of NGXS and
 *   `disabled` of its devtools plugin are not a literal or an environment value, and a `*.routes.ts` file with an
 *   Angular route table holds no other function. A public method whose name ends in `$` sets `loading(true)` inside
 *   `defer()`, not before it. Repeats the entries of `typescript`, which this list replaces.
 * - `eslint/no-restricted-globals`: below `src/`, no `window`, `navigator`, `sessionStorage`, `matchMedia`,
 *   `requestAnimationFrame`, `CSS` or DOM observer from the global scope; keep `inject(DOCUMENT)` in a field or constant
 *   and read them from its `defaultView`. Repeats the `fetch` entry of `boundaries` for its layer folders.
 * - `typescript/no-restricted-types`: route guard and resolver types (`CanActivateFn`, `ResolveFn` and the like) only below
 *   `feature/` or `feature-…/`; checks `src/app/` and the other layer folders below `src/`.
 *
 * Turned off:
 * - `@angular-eslint/component-max-inline-declarations` in tests, stories, stubs and mocks.
 * - `eslint/no-restricted-globals` in tests, stories, stubs, mocks, workers, test setup, `main.ts` and `*.util.ts`; there
 *   `local/util-purity` of `typescript` reports these globals.
 * - `typescript/no-restricted-types` in tests, stories, stubs and mocks.
 */
export const angular: OxlintConfig = {
  categories: { correctness: 'off' },
  jsPlugins: [ANGULAR_ESLINT_PLUGIN, ESLINT_JS_PLUGIN, LOCAL_PLUGIN, NO_UNUSED_ANGULAR_FIELDS_PLUGIN],
  overrides: [
    {
      files: ANGULAR_FILES,
      globals: toOxlintGlobals(environment),
      rules: {
        '@angular-eslint/contextual-lifecycle': 'error',
        '@angular-eslint/no-empty-lifecycle-method': 'error',
        '@angular-eslint/no-input-rename': ['error', { allowedNames: [] }],
        '@angular-eslint/no-inputs-metadata-property': 'error',
        '@angular-eslint/no-output-native': 'error',
        '@angular-eslint/no-output-on-prefix': 'error',
        '@angular-eslint/no-output-rename': 'error',
        '@angular-eslint/no-outputs-metadata-property': 'error',
        '@angular-eslint/prefer-inject': 'error',
        '@angular-eslint/prefer-on-push-component-change-detection': ['error', { allowExplicitOnPush: true }],
        '@angular-eslint/prefer-standalone': ['error', { allowExplicitStandalone: true }],
        '@angular-eslint/use-pipe-transform-interface': 'error',
        '@angular-eslint/use-lifecycle-interface': 'warn',
        '@angular-eslint/prefer-signals': [
          'error',
          {
            preferReadonlySignalProperties: true,
            preferInputSignals: true,
            preferQuerySignals: true,
            useTypeChecking: false,
            additionalSignalCreationFunctions: []
          }
        ],
        '@angular-eslint/use-injectable-provided-in': ['error', { allowProvidedInNull: false }],
        '@angular-eslint/prefer-service-decorator': 'error',
        '@angular-eslint/prefer-signal-model': ['error', { useTypeChecking: false }],
        '@angular-eslint/prefer-host-metadata-property': 'error',
        '@angular-eslint/no-implicit-take-until-destroyed': 'error',
        '@angular-eslint/no-async-lifecycle-method': 'error',
        '@angular-eslint/prefer-output-readonly': 'warn',
        '@angular-eslint/prefer-output-emitter-ref': 'warn',
        '@angular-eslint/sort-lifecycle-methods': 'warn',
        '@angular-eslint/computed-must-return': 'error',
        '@angular-eslint/no-global-document': 'error',
        '@angular-eslint/no-duplicates-in-metadata-arrays': 'error',
        '@angular-eslint/no-lifecycle-call': 'error',
        '@angular-eslint/require-lifecycle-on-prototype': 'error',
        '@angular-eslint/relative-url-prefix': 'error',
        '@angular-eslint/use-component-selector': 'error',
        '@angular-eslint/inject-at-top': ['error', { additionalInjectFunctions: [] }],
        '@angular-eslint/no-queries-metadata-property': 'error',
        '@angular-eslint/no-pipe-impure': 'error',
        '@angular-eslint/use-component-view-encapsulation': 'error',
        '@angular-eslint/consistent-component-styles': ['error', 'string'],
        '@angular-eslint/no-forward-ref': 'error',
        '@angular-eslint/component-max-inline-declarations': ['error', { template: 3, styles: 3, animations: 15 }],
        'local/component-folder': 'error',
        'local/no-component-tag-query': 'error',
        'local/no-public-writable-signal': 'error',
        'eslint-js/no-restricted-syntax': ['error', ...ANGULAR_RESTRICTIONS]
      }
    },
    {
      files: ANGULAR_SOURCE_FILES,
      rules: { 'eslint-js/no-restricted-syntax': ['error', ...SYNTAX_RESTRICTIONS] }
    },
    {
      files: ROUTES_FILES,
      rules: { 'eslint-js/no-restricted-syntax': ['error', ...SYNTAX_RESTRICTIONS, ROUTE_FUNCTION_RESTRICTION] }
    },
    // Code outside `src/`, such as the scripts of a browser extension, has no injector to read `DOCUMENT` from.
    { files: ANGULAR_SOURCE_FILES, rules: { 'eslint/no-restricted-globals': ['error', ...BROWSER_GLOBAL_RESTRICTIONS] } },
    {
      files: PURE_LAYER_TS_FILES,
      rules: { 'eslint/no-restricted-globals': ['error', { ...LAYER_FETCH, globals: LAYER_GLOBALS }] }
    },
    { files: OUTSIDE_TS_FILES, rules: { 'eslint/no-restricted-globals': ['error', ...BROWSER_GLOBAL_RESTRICTIONS] } },
    { files: TEST_CODE_FILES, rules: { '@angular-eslint/component-max-inline-declarations': 'off' } },
    { files: BROWSER_GLOBAL_FILES, rules: { 'eslint/no-restricted-globals': 'off' } },
    { files: LAYER_BROWSER_FILES, rules: { 'eslint/no-restricted-globals': ['error', LAYER_FETCH] } },
    { files: UNRESTRICTED_FILES, rules: { 'eslint/no-restricted-globals': 'off' } },
    { files: OUTSIDE_FEATURE_FILES, rules: { 'typescript/no-restricted-types': ['error', { types: GUARD_TYPE_RESTRICTIONS }] } },
    { files: GUARD_FILES, rules: { 'typescript/no-restricted-types': 'off' } },
    { files: ANGULAR_TEST_FILES, rules: { 'eslint-js/no-restricted-syntax': ['error', ...ANGULAR_RESTRICTIONS] } },
    { files: TEST_FILES, rules: { 'eslint-js/no-restricted-syntax': ['error', ...TYPESCRIPT_RESTRICTIONS] } },
    { files: ACTION_FILES, rules: { 'eslint-js/no-restricted-syntax': ['error', ...ACTION_RESTRICTIONS] } }
  ]
};
