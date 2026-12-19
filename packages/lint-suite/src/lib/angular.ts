import noUnusedAngularInstanceFieldPlugin from '@lint-suite/eslint-no-unused-angular-fields';
import { configs, createProcessor } from 'angular-eslint';
import { defineConfig } from 'eslint/config';
import globals from 'globals';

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
 * - `@angular-eslint/prefer-on-push-component-change-detection`: components must not opt out of OnPush, the default since
 *   Angular v22.
 * - `@angular-eslint/prefer-signals`: use readonly signal inputs and queries instead of `@Input()`, `@ViewChild()` and
 *   other legacy decorators.
 * - `@angular-eslint/use-injectable-provided-in`: `@Injectable()` must set `providedIn` so the service is tree-shakable.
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
 */
export const angular = defineConfig([
  {
    files: ['**/*.ts'],
    extends: [...configs.tsRecommended],
    plugins: {
      'lint-suite-angular': noUnusedAngularInstanceFieldPlugin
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
      '@angular-eslint/prefer-on-push-component-change-detection': 'error', // v22: flags only explicit opt-out of OnPush (omission now means OnPush)
      '@angular-eslint/prefer-signals': 'error',
      '@angular-eslint/use-injectable-provided-in': 'error',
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
      '@angular-eslint/no-developer-preview': 'warn', // Flag APIs marked @developerPreview (no breaking-change policy)
      '@angular-eslint/no-experimental': 'warn' // Flag APIs marked @experimental
    }
  }
]);
