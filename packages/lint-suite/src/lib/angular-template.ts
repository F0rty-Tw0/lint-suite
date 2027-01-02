import bemClassPlugin from '@lint-suite/eslint-bem-class-pattern';
import commentedCodePlugin from '@lint-suite/eslint-no-commented-out-code';
import modifierPlugin from '@lint-suite/eslint-no-modifier-without-base';
import unstyledPlugin from '@lint-suite/eslint-no-unstyled-classes';
import { configs } from 'angular-eslint';
import type { ESLint } from 'eslint';
import { defineConfig } from 'eslint/config';

const rules = {
  ...bemClassPlugin.rules,
  ...commentedCodePlugin.rules,
  ...modifierPlugin.rules,
  ...unstyledPlugin.rules
};
const versions = [
  bemClassPlugin.meta?.version,
  commentedCodePlugin.meta?.version,
  modifierPlugin.meta?.version,
  unstyledPlugin.meta?.version
];
// The ESLint cache compares the version, so it must change with any package.
const meta = {
  name: 'lint-suite-angular-template',
  version: versions.join('+')
};
const lintSuiteAngularTemplatePlugin: ESLint.Plugin = { meta, rules };

/**
 * Angular template rules for `.html` files: correctness, accessibility and modern template syntax.
 *
 * Extends: angular-eslint `templateAccessibility` and `templateRecommended`
 * ([docs](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/README.md)).
 *
 * [All rules with examples](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/angular-template.md).
 *
 * Rules:
 * - `max-lines`: a template holds at most 150 lines, blank lines and comments not counted.
 * - `lint-suite-angular-template/no-unstyled-classes`: a template class name that no stylesheet of the component selects.
 * - `lint-suite-angular-template/no-modifier-without-base`: a BEM modifier class on an element without its base class.
 * - `lint-suite-angular-template/bem-class-pattern`: a BEM class name that does not match `block__element--modifier`.
 * - `lint-suite-angular-template/no-commented-out-code`: an HTML comment that holds tags or a control flow block.
 * - `@angular-eslint/template/prefer-template-literal`: use template literals instead of string concatenation.
 * - `@angular-eslint/template/no-any`: no `$any()`, which switches off template type checking.
 * - `@angular-eslint/template/no-duplicate-attributes`: no duplicate input bindings or output listeners on one element.
 * - `@angular-eslint/template/button-has-type`: every `<button>` declares a valid `type`.
 * - `@angular-eslint/template/no-positive-tabindex`: `tabindex` must not be positive.
 * - `@angular-eslint/template/valid-aria`: ARIA attributes and their values must be valid.
 * - `@angular-eslint/template/alt-text`: images and similar elements need `alt`, `aria-label` or `aria-labelledby`.
 * - `@angular-eslint/template/elements-content`: headings, anchors and buttons must have content.
 * - `@angular-eslint/template/click-events-have-key-events`: a click handler needs a keyup, keydown or keypress handler too.
 * - `@angular-eslint/template/mouse-events-have-key-events`: `mouseover` and `mouseout` need matching `focus` and `blur`.
 * - `@angular-eslint/template/table-scope`: the `scope` attribute is allowed only on `<th>`.
 * - `@angular-eslint/template/no-autofocus`: no `autofocus` attribute.
 * - `@angular-eslint/template/no-distracting-elements`: no distracting elements such as `<marquee>` or `<blink>`.
 * - `@angular-eslint/template/prefer-control-flow`: use built-in control flow (`@if`, `@for`) instead of `*ngIf` and `*ngFor`.
 * - `@angular-eslint/template/prefer-self-closing-tags`: an element with no content uses a self-closing tag.
 * - `@angular-eslint/template/prefer-ngsrc`: `<img>` uses `ngSrc` instead of `src`. Off in `index.html`.
 * - `@angular-eslint/template/prefer-built-in-pipes`: use built-in pipes such as `lowercase` instead of JS methods.
 * - `@angular-eslint/template/no-interpolation-in-attributes`: use property binding instead of interpolation in attributes.
 * - `@angular-eslint/template/no-nested-tags`: no `<p>` inside `<p>` and no `<a>` inside `<a>`.
 * - `@angular-eslint/template/use-track-by-function`: `*ngFor` must set a `trackBy` function.
 * - `@angular-eslint/template/label-has-associated-control`: every `<label>` is tied to a form control.
 * - `@angular-eslint/template/prefer-at-else`: use `@else` instead of a second `@if` with the opposite condition.
 * - `@angular-eslint/template/prefer-at-empty`: use `@empty` in `@for` instead of a separate `@if` for the empty case.
 * - `@angular-eslint/template/prefer-contextual-for-variables`: use `$index`, `$first` and friends in `@for` instead of
 *   aliasing them.
 * - `@angular-eslint/template/no-empty-control-flow`: no empty control flow blocks, usually left from a refactor.
 * - `@angular-eslint/template/require-switch-default`: every `@switch` has a `@default` block or `@default never`.
 * - `@angular-eslint/template/prefer-class-binding`: use `[class]` bindings instead of `ngClass`.
 * - `@angular-eslint/template/prefer-style-binding`: use `[style]` bindings instead of `ngStyle`.
 * - `@angular-eslint/template/no-multi-token-class-key`: a key in a `[class]` object holds one class name.
 * - `@angular-eslint/template/prefer-let-for-async-pipe`: an `async` pipe used twice in one view becomes one `@let`.
 * - `@angular-eslint/template/no-outerhtml`: no `outerHTML`, which makes Angular lose the element.
 * - `@angular-eslint/template/prefer-static-string-properties`: a static string is a plain attribute, not a property
 *   binding, which saves change detection work.
 * - `@angular-eslint/template/no-non-null-assertion`: no `!` non-null assertions in templates.
 * - `@angular-eslint/template/no-inline-styles`: no inline `style="..."` attributes.
 * - `@angular-eslint/template/conditional-complexity` (warn): a template condition stays at complexity 5 or less.
 * - `@angular-eslint/template/attributes-order`: attributes sorted as structural directive, template reference, input,
 *   two-way binding, plain attribute, output; alphabetical within each group.
 */
export const angularTemplate = defineConfig([
  {
    files: ['**/*.html'],
    extends: [...configs.templateAccessibility, ...configs.templateRecommended],
    plugins: {
      'lint-suite-angular-template': lintSuiteAngularTemplatePlugin
    },
    rules: {
      'max-lines': ['error', { max: 150, skipBlankLines: true, skipComments: true }],
      // A template class name no stylesheet of the component selects is
      // reported.
      // Bad: class="ghost" with no .ghost rule
      // Good: add .ghost, or drop the class
      'lint-suite-angular-template/no-unstyled-classes': 'error',
      // A BEM modifier without its base class on the same element is reported.
      // Bad: class="table__row--active"
      // Good: class="table__row table__row--active"
      'lint-suite-angular-template/no-modifier-without-base': 'error',
      // A BEM class name with more than one element or modifier, or with a
      // misplaced separator, is reported.
      // Bad: class="table__row__cell"
      // Good: class="table__cell"
      'lint-suite-angular-template/bem-class-pattern': 'error',
      // An HTML comment that holds markup is reported.
      // Bad: <!-- <app-order /> -->
      // Good: delete it, or say in words what a reader should know
      'lint-suite-angular-template/no-commented-out-code': 'error',
      '@angular-eslint/template/prefer-template-literal': 'error',
      '@angular-eslint/template/no-any': 'error',
      '@angular-eslint/template/no-duplicate-attributes': 'error',
      '@angular-eslint/template/button-has-type': 'error',
      '@angular-eslint/template/no-positive-tabindex': 'error',
      '@angular-eslint/template/valid-aria': 'error',
      '@angular-eslint/template/alt-text': 'error',
      '@angular-eslint/template/elements-content': 'error',
      '@angular-eslint/template/click-events-have-key-events': 'error',
      '@angular-eslint/template/mouse-events-have-key-events': 'error',
      '@angular-eslint/template/table-scope': 'error',
      '@angular-eslint/template/no-autofocus': 'error',
      '@angular-eslint/template/no-distracting-elements': 'error',
      '@angular-eslint/template/prefer-control-flow': 'error',
      '@angular-eslint/template/prefer-self-closing-tags': 'error',
      '@angular-eslint/template/prefer-ngsrc': 'error',
      '@angular-eslint/template/prefer-built-in-pipes': 'error',
      '@angular-eslint/template/no-interpolation-in-attributes': 'error',
      '@angular-eslint/template/no-nested-tags': 'error',
      '@angular-eslint/template/use-track-by-function': 'error',
      '@angular-eslint/template/label-has-associated-control': 'error',
      '@angular-eslint/template/prefer-at-else': 'error', // v21: @if/@else syntax
      '@angular-eslint/template/prefer-at-empty': 'error', // v21: @for/@empty syntax
      '@angular-eslint/template/prefer-contextual-for-variables': 'error', // v21: Use $index, $first, etc.
      '@angular-eslint/template/no-empty-control-flow': 'error', // v21: Catch incomplete refactoring
      '@angular-eslint/template/require-switch-default': 'error', // A value without a @case would show nothing
      '@angular-eslint/template/prefer-class-binding': 'error', // v21.2.0: Prefer [class] over ngClass
      '@angular-eslint/template/prefer-style-binding': 'error', // v22.4: Prefer [style] over ngStyle
      '@angular-eslint/template/no-multi-token-class-key': 'error', // Angular drops such a key without an error
      '@angular-eslint/template/prefer-let-for-async-pipe': 'error', // Each async pipe subscribes again
      '@angular-eslint/template/no-outerhtml': 'error', // Angular loses the element when the value changes
      '@angular-eslint/template/prefer-static-string-properties': 'error', // Reduce change detection
      '@angular-eslint/template/no-non-null-assertion': 'error', // Forbid `!` assertions in templates
      '@angular-eslint/template/no-inline-styles': 'error', // Forbid inline style="..." attributes
      '@angular-eslint/template/conditional-complexity': ['warn', { maxComplexity: 5 }], // Template readability
      '@angular-eslint/template/attributes-order': [
        'error',
        {
          alphabetical: true,
          order: [
            'STRUCTURAL_DIRECTIVE', // e.g. `*ngIf="true"`, `*ngFor="let item of items"`
            'TEMPLATE_REFERENCE', // e.g. `<input #inputRef>`
            'INPUT_BINDING', // e.g. `[id]="3"`, `[attr.colspan]="colspan"`, [style.width.%]="100", [@triggerName]="expression", `bind-id="handleChange()"`
            'TWO_WAY_BINDING', // e.g. `[(id)]="id"`, `bindon-id="id"
            'ATTRIBUTE_BINDING', // e.g. `<input required>`, `id="3"`
            'OUTPUT_BINDING' // e.g. `(idChange)="handleChange()"`, `on-id="handleChange()"`
          ]
        }
      ]
    }
  },
  {
    // Angular does not compile a page, so nothing there reads ngSrc.
    files: ['**/index.html'],
    rules: {
      '@angular-eslint/template/prefer-ngsrc': 'off'
    }
  }
]);
