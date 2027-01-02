import noUnusedAngularInstanceFieldPlugin from '@lint-suite/eslint-no-unused-angular-fields';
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
import { TEST_CODE_FILES } from '@lint-suite/rule-internals/common/test-folder.const.ts';
import { configs, createProcessor } from 'angular-eslint';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

import { angularArchitecture } from './angular-architecture.ts';
import { localPlugin } from './typescript-local-plugin.ts';

const ANGULAR_FILES = ['**/*.ts'];

// Both globs of a pair have to match. The test globs alone would make ESLint lint `a.stories.mdx`.
const ANGULAR_TEST_FILES = TEST_CODE_FILES.map((testFile) => ['**/*.ts', testFile]);

/**
 * Angular rules for components, directives and services in `.ts` files. Also makes inline templates
 * available to the `angularTemplate` preset.
 *
 * Extends: angular-eslint `tsRecommended`
 * ([docs](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/README.md)).
 *
 * [All rules with examples](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/angular.md).
 *
 * Rules:
 * - `lint-suite-angular/no-unused-angular-fields`: component and directive members that nothing reads (class, template or
 *   host) are dead; checks the whole project.
 * - `local/component-folder`: a component with a template or style file of the same name has a folder of its own,
 *   with the name of its file. One that is alone in its layer folder may stay there.
 * - `local/no-public-writable-signal`: a service keeps its writable signals and resources private and gives out `asReadonly()`.
 * - `local/no-component-tag-query`: no `querySelector`, `closest` and the like with the tag of another component.
 * - `@angular-eslint/prefer-on-push-component-change-detection`: components must not opt out of OnPush, the default since
 *   Angular v22.
 * - `@angular-eslint/prefer-signals`: use readonly signal inputs and queries instead of `@Input()`, `@ViewChild()` and
 *   other legacy decorators.
 * - `@angular-eslint/use-injectable-provided-in`: `@Injectable()` must set `providedIn` so the service is tree-shakable.
 * - `@angular-eslint/prefer-service-decorator`: `@Service()` instead of `@Injectable({ providedIn: 'root' })`; needs
 *   Angular v22.
 * - `@angular-eslint/prefer-signal-model`: use `model()` instead of an input and output pair for two-way binding.
 * - `@angular-eslint/no-uncalled-signals`: flags logic on a signal itself where its value (`signal()`) was meant.
 * - `@angular-eslint/prefer-host-metadata-property`: use the `host` metadata property instead of `@HostBinding()` and
 *   `@HostListener()`.
 * - `@angular-eslint/no-implicit-take-until-destroyed`: `takeUntilDestroyed()` outside an injection context must get an
 *   explicit `DestroyRef`.
 * - `@angular-eslint/no-async-lifecycle-method`: lifecycle hooks must not be async; Angular does not await them.
 * - `@angular-eslint/prefer-output-readonly` (warn): outputs must be `readonly` so they can't be reassigned.
 * - `@angular-eslint/prefer-output-emitter-ref` (warn): use the `output()` function instead of `@Output()`.
 * - `@angular-eslint/sort-lifecycle-methods` (warn): lifecycle hooks are declared in the order Angular calls them.
 * - `@angular-eslint/computed-must-return`: a `computed()` must return a value.
 * - `@angular-eslint/reactive-context-must-read-signal`: `computed()`, `linkedSignal()` and `effect()` must read at least
 *   one signal, or they never re-run.
 * - `@angular-eslint/no-global-document`: Angular classes use `inject(DOCUMENT)` instead of the global `document`, which
 *   does not exist during server-side rendering.
 * - `@angular-eslint/no-duplicates-in-metadata-arrays`: no duplicate entries in metadata arrays such as `imports` and
 *   `providers`.
 * - `@angular-eslint/no-lifecycle-call`: no manual calls to lifecycle hooks such as `this.ngOnInit()`.
 * - `@angular-eslint/require-lifecycle-on-prototype`: lifecycle hooks must be methods, not arrow-function fields.
 * - `@angular-eslint/relative-url-prefix`: `templateUrl` and `styleUrl` paths must start with `./` or `../`.
 * - `@angular-eslint/use-component-selector`: every component must declare a `selector`.
 * - `@angular-eslint/no-developer-preview` (warn): flags APIs marked as developer preview (no breaking-change policy).
 * - `@angular-eslint/no-experimental` (warn): flags APIs marked as experimental.
 * - `@angular-eslint/inject-at-top`: `inject()` fields stand before every other field.
 * - `@angular-eslint/no-queries-metadata-property`: no `queries` in the metadata; use `viewChild()` and the like.
 * - `@angular-eslint/no-pipe-impure`: no `pure: false`; such a pipe runs at every change detection.
 * - `@angular-eslint/use-component-view-encapsulation`: no `ViewEncapsulation.None`, which makes the styles global.
 * - `@angular-eslint/consistent-component-styles`: one style is `styleUrl` or a `styles` string, not a list.
 * - `@angular-eslint/no-forward-ref`: no `forwardRef()`; put the two classes in an order that works.
 * - `@angular-eslint/component-max-inline-declarations`: an inline template or inline styles have at most 3 lines, animations 15.
 * - `no-restricted-syntax`: `handleError` of an `ErrorHandler` takes `unknown`; inputs, outputs and models stand after
 *   `inject()` and before the other fields; no field after the constructor; no `catchError` in the pipe of a `toSignal`
 *   read, use `rxResource`. A public method whose name ends in `$` sets `loading(true)` inside `defer()`, not before it.
 *   Repeats the entries of the `typescript` preset, which this list replaces.
 * - `@typescript-eslint/no-restricted-types`: route guard and resolver types (`CanActivateFn`, `ResolveFn` and the like)
 *   only below `feature/` or `feature-…/`; checks `src/app/` and the other layer folders below `src/`.
 *
 * Rules for files below `src/`, except tests and stories:
 * - `no-restricted-syntax`: `developmentMode` of NGXS and `disabled` of its devtools plugin are not a literal or an
 *   environment value; a `*.routes.ts` file with an Angular route table holds no other function. Repeats the
 *   entries for all files.
 *
 * Rules for files below `src/`, except the files named under "Turned off":
 * - `no-restricted-globals`: no `window`, `navigator`, `sessionStorage`, `matchMedia`, `requestAnimationFrame`, `CSS` or
 *   DOM observer from the global scope; keep `inject(DOCUMENT)` in a field or constant and read them from its
 *   `defaultView`. Repeats the `fetch` entry of the `boundaries` preset for its layer folders.
 *
 * Rules for files below `src/app/`, except tests and stories:
 * - `no-restricted-imports`: no import from the `feature/` barrel or the root barrel of the app, which pull lazy pages into
 *   the start bundle.
 * - `no-restricted-properties`: `process.env` is read only in `*.schema.ts` and `config/`.
 *
 * Turned off:
 * - `@angular-eslint/component-max-inline-declarations` in test code, stories, stubs and mocks.
 * - `no-restricted-globals` in tests, stories, stubs, mocks, workers, test setup, `main.ts` and `*.util.ts`; there
 *   `local/util-purity` of the `typescript` preset reports these globals.
 * - `@typescript-eslint/no-restricted-types` in tests, stories, stubs and mocks.
 */
export const angular = defineConfig([
  {
    files: ANGULAR_FILES,
    extends: [...configs.tsRecommended],
    plugins: {
      'lint-suite-angular': noUnusedAngularInstanceFieldPlugin,
      local: localPlugin
    },
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.es2025,
        ...globals.node
      },
      parserOptions: {
        projectService: true
      }
    },
    processor: createProcessor(),
    rules: {
      // Component and directive members nothing reads (class, template, host)
      // are dead.
      // Bad: private unused = 1; read nowhere
      // Good: delete it, or read it in the template
      'lint-suite-angular/no-unused-angular-fields': ['error', { analysis: 'project' }],
      // Bad: ui/order-card.component.ts beside ui/order-list.component.ts
      // Good: ui/order-card/order-card.component.ts
      'local/component-folder': 'error',
      // Bad: public readonly count = signal(0);   Good: public readonly count = this.writableCount.asReadonly();
      'local/no-public-writable-signal': 'error',
      // Bad: page.querySelector('app-menu select')   Good: viewChild(), an output, or a method on a shared service
      'local/no-component-tag-query': 'error',
      '@angular-eslint/prefer-on-push-component-change-detection': 'error', // v22: flags only explicit opt-out of OnPush (omission now means OnPush)
      '@angular-eslint/prefer-signals': 'error',
      '@angular-eslint/use-injectable-provided-in': 'error',
      '@angular-eslint/prefer-service-decorator': 'error', // v22: @Service() means @Injectable({ providedIn: 'root' })
      '@angular-eslint/prefer-signal-model': 'error',
      '@angular-eslint/no-uncalled-signals': 'error',
      '@angular-eslint/prefer-host-metadata-property': 'error',
      '@angular-eslint/no-implicit-take-until-destroyed': 'error', // v21.2.0: Enforce explicit DestroyRef
      '@angular-eslint/no-async-lifecycle-method': 'error', // Prevent async lifecycle hooks
      '@angular-eslint/prefer-output-readonly': 'warn', // Prevent accidental reassignment
      '@angular-eslint/prefer-output-emitter-ref': 'warn', // Modern output() function over @Output()
      '@angular-eslint/sort-lifecycle-methods': 'warn', // Consistent lifecycle method ordering
      '@angular-eslint/computed-must-return': 'error', // Catch silent computed() bugs missing a return
      '@angular-eslint/reactive-context-must-read-signal': 'error', // v22.3: computed/linkedSignal/effect that reads no signal never re-runs
      '@angular-eslint/no-global-document': 'error', // Not available during server-side rendering
      '@angular-eslint/no-duplicates-in-metadata-arrays': 'error', // Catch duplicate imports/providers in @Component/@NgModule
      '@angular-eslint/no-lifecycle-call': 'error', // Forbid manual this.ngOnInit() calls
      '@angular-eslint/require-lifecycle-on-prototype': 'error', // Lifecycle hooks must be methods, not arrow-fn fields
      '@angular-eslint/relative-url-prefix': 'error', // Require ./ in templateUrl/styleUrl for portability
      '@angular-eslint/use-component-selector': 'error', // All components must declare a selector
      '@angular-eslint/inject-at-top': 'error', // Fields above an inject() cannot use it yet
      '@angular-eslint/no-queries-metadata-property': 'error', // viewChild() instead of queries: { ... }
      '@angular-eslint/no-pipe-impure': 'error', // An impure pipe runs at every change detection
      '@angular-eslint/use-component-view-encapsulation': 'error', // ViewEncapsulation.None makes styles global
      '@angular-eslint/consistent-component-styles': 'error', // styleUrl instead of a styleUrls list of one
      '@angular-eslint/no-forward-ref': 'error', // It hides classes that need each other
      '@angular-eslint/component-max-inline-declarations': 'error', // More than 3 lines go to a file
      '@angular-eslint/no-developer-preview': 'warn', // Flag APIs marked @developerPreview (no breaking-change policy)
      '@angular-eslint/no-experimental': 'warn' // Flag APIs marked @experimental
    }
  },
  {
    files: ANGULAR_TEST_FILES,
    rules: { '@angular-eslint/component-max-inline-declarations': 'off' }
  },
  {
    // Test and action files have lists of their own, and a list replaces the one before it.
    files: ANGULAR_FILES,
    ignores: [...TEST_FILES, ...ACTION_FILES],
    rules: {
      // Bad: handleError(error: Error)        Good: handleError(error: unknown)
      // Bad: total = signal(0); id = input()  Good: api = inject(Api); id = input(); total = signal(0);
      // Bad: toSignal(plans$.pipe(catchError(() => of(null))))  Good: rxResource({ stream: () => plans$ })
      // Bad: load$() { this.state.loading(true); return get$(); }  Good: load$() { return defer(() => this.start$()); }
      'no-restricted-syntax': ['error', ...ANGULAR_RESTRICTIONS]
    }
  },
  {
    // Code outside `src/`, such as the scripts of a browser extension, has no injector to read `DOCUMENT` from.
    files: ['**/src/**/*.ts'],
    ignores: BROWSER_GLOBAL_FILES,
    rules: {
      // Bad: window.innerWidth
      // Good: const document = inject(DOCUMENT); document.defaultView?.innerWidth
      'no-restricted-globals': ['error', ...BROWSER_GLOBAL_RESTRICTIONS]
    }
  },
  {
    files: OUTSIDE_FEATURE_FILES,
    ignores: GUARD_FILES,
    plugins: { '@typescript-eslint': tseslint.plugin },
    rules: {
      // Bad: domain-logic/orders.guard.ts   Good: feature/orders.guard.ts
      '@typescript-eslint/no-restricted-types': ['error', { types: GUARD_TYPE_RESTRICTIONS }]
    }
  },
  ...angularArchitecture
]);
