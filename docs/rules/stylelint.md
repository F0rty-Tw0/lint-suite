# Stylelint

<!-- Generated file. Edit the examples in shared/rule-docs/src/examples, then run: pnpm exec nx run rule-docs:generate -->

This preset checks `.css` and `.scss` files, and the inline `styles` of Angular components. It also reports a `stylelint-disable` comment that names no rule, gives no reason after `--` or hides no problem. Examples of other rules may write out colors to stay short.

- [Rules added by lint-suite](#rules-added-by-lint-suite)
- [From stylelint-config-standard](#from-stylelint-config-standard)
- [From stylelint-config-standard-scss](#from-stylelint-config-standard-scss)
- [From stylelint-config-recess-order](#from-stylelint-config-recess-order)

## Rules added by lint-suite

### `lint-suite/bem-pattern`

Start every class and custom property in the styles of a component with the BEM block named after the file. In `card.component.scss` these are classes such as `.card`, `.card__title` and `.card--wide`, and custom properties such as `--card-gap`.

**Error**

**Wrong**

`card.component.scss`

```scss
.card {
  --gap: 8px;

  padding: var(--gap);
}

.title {
  font-weight: bold;
}
```

**Right**

`card.component.scss`

```scss
.card {
  --card-gap: 8px;

  padding: var(--card-gap);
}

.card__title {
  font-weight: bold;
}
```

Change the class in the template too. Classes that start with `is-`, `has-`, `js-` or `qa-` are allowed, and so are custom properties that start with `--mdc` or `--sys`.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/stylelint/bem-pattern#readme)

### `lint-suite/no-commented-out-code`

Delete styles instead of commenting them out. Version control keeps the old lines. A stylesheet with nothing but comments is reported too.

**Error**

**Wrong**

```scss
.card {
  // padding: 8px;
  gap: 8px;
}
```

**Right**

```scss
.card {
  // The list around the card sets the padding.
  gap: 8px;
}
```

Words, Stylelint directives, license headers and SassDoc comments are allowed.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/stylelint/no-commented-out-code#readme)

### `lint-suite/no-unused-classes`

Delete styles for a class that no template of the stylesheet uses, or use the class in a template. In a global stylesheet, delete styles for a class that nothing in the workspace names.

**Error**

Off in `*.ts`

**Wrong**

`card.component.scss`

```scss
.card {
  padding: 8px;
}

.card__title {
  font-weight: bold;
}

.card__price {
  color: green;
}
```

`card.component.html`

```html
<article class="card">
  <h2 class="card__title">Coffee</h2>
</article>
```

**Right**

`card.component.scss`

```scss
.card {
  padding: 8px;
}

.card__title {
  font-weight: bold;
}
```

`card.component.html`

```html
<article class="card">
  <h2 class="card__title">Coffee</h2>
</article>
```

In a stylesheet with templates, nothing is reported when one of them builds its class names in a way the rule cannot read, such as `[ngClass]="classes"`. A stylesheet without a template is checked only when the `styles` of a build name it or a stylesheet named there loads it. List classes that a library sets in `ignoreClassPatterns`.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/stylelint/no-unused-classes#readme)

### `color-named`

Do not write a color by its name. Use a custom property, so that the color follows the theme.

**Error**

Off in `_tokens.scss`

**Options**

```json
[
  "never"
]
```

**Wrong**

```scss
.card {
  color: navy;
}
```

**Right**

```scss
.card {
  color: var(--app-color-text);
}
```

`transparent` and `currentcolor` are allowed. Files that define the colors, such as `_tokens.scss` and `dark-theme.scss`, are not checked.

[Rule documentation](https://stylelint.io/user-guide/rules/color-named/)

### `color-no-hex`

Do not write a hex color. Use a custom property, so that the color follows the theme.

**Error**

Off in `_tokens.scss`

**Wrong**

```scss
.card {
  background-color: #f6f8f7;
}
```

**Right**

```scss
.card {
  background-color: var(--app-color-surface);
}
```

Files that define the colors, such as `_tokens.scss` and `dark-theme.scss`, are not checked.

[Rule documentation](https://stylelint.io/user-guide/rules/color-no-hex/)

### `function-disallowed-list`

Do not write a color with a color function such as `rgb()`, `hsl()` or `oklch()`. Use a custom property, and `color-mix()` to make it transparent.

**Error**

Off in `_tokens.scss`

**Options**

```json
[
  [
    "/^(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)$/i"
  ]
]
```

**Wrong**

```scss
.card {
  border-color: rgb(0 0 0 / 20%);
}
```

**Right**

```scss
.card {
  border-color: color-mix(in srgb, var(--app-color-text) 20%, transparent);
}
```

`color-mix()` and `light-dark()` are allowed. Files that define the colors, such as `_tokens.scss` and `dark-theme.scss`, are not checked.

[Rule documentation](https://stylelint.io/user-guide/rules/function-disallowed-list/)

## From stylelint-config-standard

### `alpha-value-notation`

Write the alpha value of a color as a percentage. Write `opacity` and similar properties, such as `fill-opacity`, as a number.

**Error**

**Options**

```json
[
  "percentage",
  {
    "exceptProperties": [
      "opacity",
      "fill-opacity",
      "flood-opacity",
      "stop-opacity",
      "stroke-opacity"
    ]
  }
]
```

**Wrong**

```scss
.overlay {
  background-color: rgb(0 0 0 / 0.5);
  opacity: 90%;
}
```

**Right**

```scss
.overlay {
  background-color: rgb(0 0 0 / 50%);
  opacity: 0.9;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/alpha-value-notation/)

### `at-rule-empty-line-before`

Put an empty line before an at-rule such as `@media`. Leave it out when the at-rule comes first in a block, or when two at-rules without a block follow each other, such as two `@include` lines.

**Error**

**Options**

```json
[
  "always",
  {
    "except": [
      "blockless-after-blockless",
      "first-nested"
    ],
    "ignore": [
      "after-comment"
    ],
    "ignoreAtRules": [
      "else"
    ]
  }
]
```

**Wrong**

```scss
.menu {
  display: none;
}
@media (width >= 40rem) {
  .menu {
    display: flex;
  }
}
```

**Right**

```scss
.menu {
  display: none;
}

@media (width >= 40rem) {
  .menu {
    display: flex;
  }
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/at-rule-empty-line-before/)

### `at-rule-no-deprecated`

Do not use at-rules that were removed from CSS, such as `@nest` and `@viewport`. Nested selectors work without `@nest`.

**Error**

**Wrong**

```scss
.card {
  @nest .dark-theme & {
    color: white;
  }
}
```

**Right**

```scss
.card {
  .dark-theme & {
    color: white;
  }
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/at-rule-no-deprecated/)

### `at-rule-no-vendor-prefix`

Write at-rules such as `@keyframes` without a vendor prefix. Current browsers support the standard name.

**Error**

**Wrong**

```scss
@-webkit-keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
```

**Right**

```scss
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/at-rule-no-vendor-prefix/)

### `block-no-empty`

Do not leave a block empty. Add the missing declarations or delete the rule.

**Error**

**Wrong**

```scss
.card {
  color: navy;
}

.card:hover {
}
```

**Right**

```scss
.card {
  color: navy;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/block-no-empty/)

### `block-no-redundant-nested-style-rules`

Do not wrap declarations in a nested `& { }` block. Write them directly in the parent rule.

**Error**

**Wrong**

```scss
.card {
  & {
    color: navy;
  }
}
```

**Right**

```scss
.card {
  color: navy;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/block-no-redundant-nested-style-rules/)

### `color-function-alias-notation`

Use `rgb()` and `hsl()` instead of `rgba()` and `hsla()`. They accept an alpha value too.

**Error**

**Options**

```json
[
  "without-alpha"
]
```

**Wrong**

```scss
.overlay {
  background-color: rgba(0 0 0 / 50%);
}
```

**Right**

```scss
.overlay {
  background-color: rgb(0 0 0 / 50%);
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/color-function-alias-notation/)

### `color-function-notation`

Separate the values in a color function with spaces instead of commas. Put a slash before the alpha value.

**Error**

**Options**

```json
[
  "modern"
]
```

**Wrong**

```scss
.overlay {
  background-color: rgb(0, 0, 0, 50%);
}
```

**Right**

```scss
.overlay {
  background-color: rgb(0 0 0 / 50%);
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/color-function-notation/)

### `color-hex-length`

Use the short form of a hex color when there is one.

**Error**

**Options**

```json
[
  "short"
]
```

**Wrong**

```scss
.card {
  color: #ffffff;
}
```

**Right**

```scss
.card {
  color: #fff;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/color-hex-length/)

### `comment-empty-line-before`

Put an empty line before a `/* */` comment, unless it comes first in a block.

**Error**

**Options**

```json
[
  "always",
  {
    "except": [
      "first-nested"
    ],
    "ignore": [
      "stylelint-commands"
    ]
  }
]
```

**Wrong**

```scss
.header {
  color: navy;
}
/* Shown on every page */
.footer {
  color: gray;
}
```

**Right**

```scss
.header {
  color: navy;
}

/* Shown on every page */
.footer {
  color: gray;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/comment-empty-line-before/)

### `comment-whitespace-inside`

Put a space after `/*` and before `*/`.

**Error**

**Options**

```json
[
  "always"
]
```

**Wrong**

```scss
/*Main navigation*/
.menu {
  display: flex;
}
```

**Right**

```scss
/* Main navigation */
.menu {
  display: flex;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/comment-whitespace-inside/)

### `container-name-pattern`

Write container names in kebab-case: lowercase words with hyphens between them.

**Error**

**Options**

```json
[
  "^(--)?([a-z][a-z0-9]*)(-[a-z0-9]+)*$"
]
```

**Wrong**

```scss
.products {
  container: productList / inline-size;
}

@container productList (width >= 20rem) {
  .card {
    display: flex;
  }
}
```

**Right**

```scss
.products {
  container: product-list / inline-size;
}

@container product-list (width >= 20rem) {
  .card {
    display: flex;
  }
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/container-name-pattern/)

### `custom-media-pattern`

Write the names of custom media queries in kebab-case: lowercase words with hyphens between them.

**Error**

**Options**

```json
[
  "^([a-z][a-z0-9]*)(-[a-z0-9]+)*$"
]
```

**Wrong**

```scss
@custom-media --wideScreen (width >= 64rem);

@media (--wideScreen) {
  .menu {
    display: flex;
  }
}
```

**Right**

```scss
@custom-media --wide-screen (width >= 64rem);

@media (--wide-screen) {
  .menu {
    display: flex;
  }
}
```

Not every browser supports `@custom-media`. A build tool such as PostCSS can replace it with normal media queries.

[Rule documentation](https://stylelint.io/user-guide/rules/custom-media-pattern/)

### `custom-property-empty-line-before`

Put an empty line between a normal declaration and a custom property that follows it. Do not put one before the first custom property in a block or between two custom properties.

**Error**

**Options**

```json
[
  "always",
  {
    "except": [
      "after-custom-property",
      "first-nested"
    ],
    "ignore": [
      "after-comment",
      "inside-single-line-block"
    ]
  }
]
```

**Wrong**

```scss
.card {
  color: navy;
  --card-gap: 1rem;

  --card-radius: 4px;
}
```

**Right**

```scss
.card {
  color: navy;

  --card-gap: 1rem;
  --card-radius: 4px;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/custom-property-empty-line-before/)

### `custom-property-no-missing-var-function`

Read a custom property with `var()`. Without it the browser ignores the declaration.

**Error**

**Wrong**

```scss
:root {
  --brand-color: navy;
}

.link {
  color: --brand-color;
}
```

**Right**

```scss
:root {
  --brand-color: navy;
}

.link {
  color: var(--brand-color);
}
```

With this preset, the rule only reports custom properties that are declared in the same file.

[Rule documentation](https://stylelint.io/user-guide/rules/custom-property-no-missing-var-function/)

### `custom-property-pattern`

Write the names of custom properties in kebab-case: lowercase words with hyphens between them.

**Error**

**Options**

```json
[
  "^([a-z][a-z0-9]*)(-[a-z0-9]+)*$"
]
```

**Wrong**

```scss
:root {
  --brandColor: navy;
}
```

**Right**

```scss
:root {
  --brand-color: navy;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/custom-property-pattern/)

### `declaration-block-no-duplicate-custom-properties`

Set each custom property only once in a block. The last value wins, so the earlier one has no effect.

**Error**

**Wrong**

```scss
:root {
  --brand-color: navy;
  --text-color: black;
  --brand-color: teal;
}
```

**Right**

```scss
:root {
  --text-color: black;
  --brand-color: teal;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/declaration-block-no-duplicate-custom-properties/)

### `declaration-block-no-duplicate-properties`

Set each property only once in a block. The last value wins, so the earlier one has no effect.

**Error**

**Options**

```json
[
  true,
  {
    "ignore": [
      "consecutive-duplicates-with-different-syntaxes"
    ]
  }
]
```

**Wrong**

```scss
.card {
  color: navy;
  background-color: white;
  color: teal;
}
```

**Right**

```scss
.card {
  color: teal;
  background-color: white;
}
```

A fallback for older browsers is allowed when both lines follow each other and use different syntax, such as `height: 100vh` and then `height: 100dvh`.

[Rule documentation](https://stylelint.io/user-guide/rules/declaration-block-no-duplicate-properties/)

### `declaration-block-no-redundant-longhand-properties`

Use the shorthand property when you set all of its parts, such as `padding` for all four sides.

**Error**

**Wrong**

```scss
.card {
  padding-top: 1rem;
  padding-right: 2rem;
  padding-bottom: 1rem;
  padding-left: 2rem;
}
```

**Right**

```scss
.card {
  padding: 1rem 2rem;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/declaration-block-no-redundant-longhand-properties/)

### `declaration-block-no-shorthand-property-overrides`

Write a shorthand property before its longhand properties. A shorthand that comes later resets them.

**Error**

**Wrong**

```scss
.card {
  padding-left: 2rem;
  padding: 1rem;
}
```

**Right**

```scss
.card {
  padding: 1rem;
  padding-left: 2rem;
}
```

In Wrong the left padding is `1rem`, in Right it is `2rem`.

[Rule documentation](https://stylelint.io/user-guide/rules/declaration-block-no-shorthand-property-overrides/)

### `declaration-empty-line-before`

Put an empty line before a declaration that follows something else, such as a custom property or a nested block. Do not put one before the first declaration in a block or between two declarations.

**Error**

**Options**

```json
[
  "always",
  {
    "except": [
      "after-declaration",
      "first-nested"
    ],
    "ignore": [
      "after-comment",
      "inside-single-line-block"
    ]
  }
]
```

**Wrong**

```scss
.card {
  --card-gap: 1rem;
  display: grid;

  gap: var(--card-gap);
}
```

**Right**

```scss
.card {
  --card-gap: 1rem;

  display: grid;
  gap: var(--card-gap);
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/declaration-empty-line-before/)

### `declaration-property-value-keyword-no-deprecated`

Do not use deprecated keywords as values. Use the current keyword instead.

**Error**

**Wrong**

```scss
.sidebar {
  overflow: overlay;
}
```

**Right**

```scss
.sidebar {
  overflow: auto;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/declaration-property-value-keyword-no-deprecated/)

### `font-family-name-quotes`

Put quotes around font names that contain spaces, digits or punctuation other than hyphens. Write other font names, such as `Arial`, without quotes.

**Error**

**Options**

```json
[
  "always-where-recommended"
]
```

**Wrong**

```scss
.title {
  font-family: Open Sans, "Arial", sans-serif;
}
```

**Right**

```scss
.title {
  font-family: "Open Sans", Arial, sans-serif;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/font-family-name-quotes/)

### `font-family-no-duplicate-names`

List each font only once in a font list.

**Error**

**Wrong**

```scss
.title {
  font-family: Arial, Helvetica, Arial, sans-serif;
}
```

**Right**

```scss
.title {
  font-family: Arial, Helvetica, sans-serif;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/font-family-no-duplicate-names/)

### `font-family-no-missing-generic-family-keyword`

End a font list with a generic family such as `sans-serif`, `serif` or `monospace`. The browser uses it when none of the other fonts is available.

**Error**

**Wrong**

```scss
.title {
  font-family: Helvetica, Arial;
}
```

**Right**

```scss
.title {
  font-family: Helvetica, Arial, sans-serif;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/font-family-no-missing-generic-family-keyword/)

### `function-calc-no-unspaced-operator`

Put a space on both sides of `+` and `-` in `calc()` and other math functions. Without the spaces the browser ignores the declaration.

**Error**

**Wrong**

```scss
.content {
  width: calc(100% -2rem);
}
```

**Right**

```scss
.content {
  width: calc(100% - 2rem);
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/function-calc-no-unspaced-operator/)

### `function-name-case`

Write function names in lowercase. Names such as `translateX` keep their capital letters.

**Error**

**Options**

```json
[
  "lower"
]
```

**Wrong**

```scss
.content {
  width: Calc(100% - 2rem);
}
```

**Right**

```scss
.content {
  width: calc(100% - 2rem);
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/function-name-case/)

### `function-url-quotes`

Put quotes around the address in `url()`.

**Error**

**Options**

```json
[
  "always"
]
```

**Wrong**

```scss
.logo {
  background-image: url(images/logo.svg);
}
```

**Right**

```scss
.logo {
  background-image: url("images/logo.svg");
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/function-url-quotes/)

### `hue-degree-notation`

Write the hue of a color with the unit `deg`.

**Error**

**Options**

```json
[
  "angle"
]
```

**Wrong**

```scss
.link {
  color: hsl(210 80% 40%);
}
```

**Right**

```scss
.link {
  color: hsl(210deg 80% 40%);
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/hue-degree-notation/)

### `import-notation`

Write the path of an `@import` as a string, without `url()`.

**Error**

**Options**

```json
[
  "string"
]
```

**Wrong**

```scss
@import url("reset.css");
```

**Right**

```scss
@import "reset.css";
```

In `.scss` files, add `.css` to a path such as `url("theme")`. Without it, Sass loads a Sass file called `theme` instead.

[Rule documentation](https://stylelint.io/user-guide/rules/import-notation/)

### `keyframe-block-no-duplicate-selectors`

Write each step of an animation only once. Put all declarations of the step in one block.

**Error**

**Wrong**

```scss
@keyframes slide-in {
  0% {
    opacity: 0;
  }

  0% {
    transform: translateX(-100%);
  }

  100% {
    opacity: 1;
    transform: none;
  }
}
```

**Right**

```scss
@keyframes slide-in {
  0% {
    opacity: 0;
    transform: translateX(-100%);
  }

  100% {
    opacity: 1;
    transform: none;
  }
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/keyframe-block-no-duplicate-selectors/)

### `keyframe-declaration-no-important`

Do not use `!important` inside `@keyframes`. Browsers ignore a declaration that has it there.

**Error**

**Wrong**

```scss
@keyframes fade-in {
  from {
    opacity: 0 !important;
  }
}
```

**Right**

```scss
@keyframes fade-in {
  from {
    opacity: 0;
  }
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/keyframe-declaration-no-important/)

### `keyframe-selector-notation`

Use percentages for all steps of an animation that has steps in between. Use `from` and `to` only when the animation has no other steps.

**Error**

**Options**

```json
[
  "percentage-unless-within-keyword-only-block"
]
```

**Wrong**

```scss
@keyframes pulse {
  from {
    opacity: 1;
  }

  50% {
    opacity: 0.5;
  }

  to {
    opacity: 1;
  }
}
```

**Right**

```scss
@keyframes pulse {
  0% {
    opacity: 1;
  }

  50% {
    opacity: 0.5;
  }

  100% {
    opacity: 1;
  }
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/keyframe-selector-notation/)

### `keyframes-name-pattern`

Write animation names in kebab-case: lowercase words with hyphens between them.

**Error**

**Options**

```json
[
  "^([a-z][a-z0-9]*)(-[a-z0-9]+)*$"
]
```

**Wrong**

```scss
.dialog {
  animation: fadeIn 200ms;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
}
```

**Right**

```scss
.dialog {
  animation: fade-in 200ms;
}

@keyframes fade-in {
  from {
    opacity: 0;
  }
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/keyframes-name-pattern/)

### `layer-name-pattern`

Write layer names in kebab-case: lowercase words with hyphens between them. A dot may separate the name of a nested layer.

**Error**

**Options**

```json
[
  "^([a-z][a-z0-9]*)([.-][a-z0-9]+)*$"
]
```

**Wrong**

```scss
@layer baseStyles {
  a {
    color: navy;
  }
}
```

**Right**

```scss
@layer base-styles {
  a {
    color: navy;
  }
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/layer-name-pattern/)

### `length-zero-no-unit`

Write a length of zero without a unit. Zero is the same length in every unit.

**Error**

**Options**

```json
[
  true,
  {
    "ignore": [
      "custom-properties"
    ],
    "ignorePreludeOfAtRules": [
      "function",
      "mixin"
    ]
  }
]
```

**Wrong**

```scss
.card {
  margin: 0px;
}
```

**Right**

```scss
.card {
  margin: 0;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/length-zero-no-unit/)

### `lightness-notation`

Write the lightness in `oklch()`, `oklab()`, `lch()` and `lab()` as a percentage.

**Error**

**Options**

```json
[
  "percentage"
]
```

**Wrong**

```scss
.link {
  color: oklch(0.5 0.15 250deg);
}
```

**Right**

```scss
.link {
  color: oklch(50% 0.15 250deg);
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/lightness-notation/)

### `media-feature-name-no-unknown`

Use only media features that exist. An unknown name is usually a typo, and the styles inside are then never applied.

**Error**

**Wrong**

```scss
@media (prefers-color-sheme: dark) {
  .card {
    color: white;
  }
}
```

**Right**

```scss
@media (prefers-color-scheme: dark) {
  .card {
    color: white;
  }
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/media-feature-name-no-unknown/)

### `media-feature-name-no-vendor-prefix`

Do not use media features with a vendor prefix. Use `resolution` to check for high-density screens.

**Error**

**Wrong**

```scss
@media (-webkit-min-device-pixel-ratio: 2) {
  .logo {
    background-image: url("logo-large.png");
  }
}
```

**Right**

```scss
@media (resolution >= 2dppx) {
  .logo {
    background-image: url("logo-large.png");
  }
}
```

Make this change by hand. `stylelint --fix` only removes the prefix, and `min-device-pixel-ratio` is not a standard media feature.

[Rule documentation](https://stylelint.io/user-guide/rules/media-feature-name-no-vendor-prefix/)

### `media-feature-range-notation`

Compare sizes in media queries with `>=`, `<=`, `>` and `<` instead of the prefixes `min-` and `max-`.

**Error**

**Options**

```json
[
  "context"
]
```

**Wrong**

```scss
@media (min-width: 40rem) {
  .menu {
    display: flex;
  }
}
```

**Right**

```scss
@media (width >= 40rem) {
  .menu {
    display: flex;
  }
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/media-feature-range-notation/)

### `media-type-no-deprecated`

Do not use deprecated media types such as `projection`, `handheld` and `tv`. They never match, so use `screen`, `print` or `all`, or check a media feature such as `width`.

**Error**

**Wrong**

```scss
@media screen, projection {
  .menu {
    display: flex;
  }
}
```

**Right**

```scss
@media screen {
  .menu {
    display: flex;
  }
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/media-type-no-deprecated/)

### `named-grid-areas-no-invalid`

Give every row of a named grid the same number of cells, and let each area form one rectangle. Otherwise the browser ignores the declaration.

**Error**

**Wrong**

```scss
.page {
  display: grid;
  grid-template-areas:
    "header header"
    "main";
}
```

**Right**

```scss
.page {
  display: grid;
  grid-template-areas:
    "header header"
    "main main";
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/named-grid-areas-no-invalid/)

### `nesting-selector-no-missing-scoping-root`

Use `&` only inside another rule. At the top level of a file it has no parent selector to stand for.

**Error**

**Options**

```json
[
  true,
  {
    "ignoreAtRules": [
      "mixin"
    ]
  }
]
```

**Wrong**

```scss
.button {
  color: navy;
}

&:hover {
  color: teal;
}
```

**Right**

```scss
.button {
  color: navy;

  &:hover {
    color: teal;
  }
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/nesting-selector-no-missing-scoping-root/)

### `no-duplicate-at-import-rules`

Import each stylesheet only once.

**Error**

**Wrong**

```scss
@import "reset.css";
@import "theme.css";
@import "reset.css";
```

**Right**

```scss
@import "reset.css";
@import "theme.css";
```

[Rule documentation](https://stylelint.io/user-guide/rules/no-duplicate-at-import-rules/)

### `no-empty-source`

Do not keep an empty stylesheet. Add styles or delete the file.

**Error**

**Wrong**

```scss

```

**Right**

```scss
.card {
  color: navy;
}
```

The file in Wrong is empty.

[Rule documentation](https://stylelint.io/user-guide/rules/no-empty-source/)

### `no-invalid-double-slash-comments`

Write comments in `.css` files as `/* */`. CSS has no `//` comments, so the browser drops the rule that follows.

**Error**

**Wrong**

`menu.css`

```css
// Main navigation
.menu {
  display: flex;
}
```

**Right**

`menu.css`

```css
/* Main navigation */
.menu {
  display: flex;
}
```

You will not see a report for Wrong. This preset reads every file as SCSS, where `//` comments are valid, so look for them in `.css` files yourself.

[Rule documentation](https://stylelint.io/user-guide/rules/no-invalid-double-slash-comments/)

### `no-invalid-position-at-import-rule`

Put `@import` above all other styles. Browsers ignore an import that comes after a style rule.

**Error**

**Options**

```json
[
  true,
  {
    "ignoreAtRules": [
      "use",
      "forward"
    ]
  }
]
```

**Wrong**

```scss
.menu {
  display: flex;
}

@import "theme.css";
```

**Right**

```scss
@import "theme.css";

.menu {
  display: flex;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/no-invalid-position-at-import-rule/)

### `no-invalid-position-declaration`

Put every declaration inside a rule with a selector. Browsers ignore a declaration that stands directly in the file or in a top-level `@media` block.

**Error**

**Options**

```json
[
  true,
  {
    "ignoreAtRules": [
      "mixin"
    ]
  }
]
```

**Wrong**

```scss
@media (width >= 40rem) {
  display: flex;
}
```

**Right**

```scss
@media (width >= 40rem) {
  .menu {
    display: flex;
  }
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/no-invalid-position-declaration/)

### `no-irregular-whitespace`

Use only normal spaces, tabs and line breaks. Special spaces often come from copied text, and CSS does not treat most of them as spaces.

**Error**

**Wrong**

```scss
.card {
  margin: 1rem auto;
}
```

**Right**

```scss
.card {
  margin: 1rem auto;
}
```

Both sides look the same. Wrong has a no-break space (`U+00A0`) between `1rem` and `auto`, so the browser ignores the declaration. Typing the space again fixes it.

[Rule documentation](https://stylelint.io/user-guide/rules/no-irregular-whitespace/)

### `number-max-precision`

Write at most 4 digits after the decimal point.

**Error**

**Options**

```json
[
  4
]
```

**Wrong**

```scss
.column {
  width: 33.333333%;
}
```

**Right**

```scss
.column {
  width: 33.3333%;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/number-max-precision/)

### `property-no-deprecated`

Do not use deprecated properties. Use the current property instead.

**Error**

**Wrong**

```scss
.gallery {
  display: grid;
  grid-gap: 1rem;
}
```

**Right**

```scss
.gallery {
  display: grid;
  gap: 1rem;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/property-no-deprecated/)

### `property-no-unknown`

Use only properties that exist. An unknown name is usually a typo, and the browser ignores the declaration.

**Error**

**Wrong**

```scss
.card {
  backgroud-color: white;
}
```

**Right**

```scss
.card {
  background-color: white;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/property-no-unknown/)

### `property-no-vendor-prefix`

Write properties without a vendor prefix. If you support browsers that need one, let a tool such as Autoprefixer add it.

**Error**

**Wrong**

```scss
.card {
  -webkit-transform: rotate(3deg);
}
```

**Right**

```scss
.card {
  transform: rotate(3deg);
}
```

The rule also reports prefixes that some browsers still need, such as `-webkit-user-select` in Safari. Check your browsers before you remove one.

[Rule documentation](https://stylelint.io/user-guide/rules/property-no-vendor-prefix/)

### `rule-empty-line-before`

Put an empty line before a rule that has several lines, unless it comes first in a block.

**Error**

**Options**

```json
[
  "always-multi-line",
  {
    "except": [
      "first-nested"
    ],
    "ignore": [
      "after-comment"
    ]
  }
]
```

**Wrong**

```scss
.header {
  color: navy;
}
.footer {
  color: gray;
}
```

**Right**

```scss
.header {
  color: navy;
}

.footer {
  color: gray;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/rule-empty-line-before/)

### `selector-anb-no-unmatchable`

Do not use `:nth-child(0)` or similar selectors that never match. Counting starts at 1.

**Error**

**Wrong**

```scss
li:nth-child(0) {
  font-weight: bold;
}
```

**Right**

```scss
li:nth-child(1) {
  font-weight: bold;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/selector-anb-no-unmatchable/)

### `selector-attribute-quotes`

Put quotes around the value in an attribute selector.

**Error**

**Options**

```json
[
  "always"
]
```

**Wrong**

```scss
input[type=email] {
  color: navy;
}
```

**Right**

```scss
input[type="email"] {
  color: navy;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/selector-attribute-quotes/)

### `selector-class-pattern`

Name classes in BEM style: `block__element--modifier`, with single hyphens between words. A short prefix such as `c-`, `is-` or `js-` is allowed.

**Error**

**Options**

```json
[
  "^(?:(?:o|c|u|t|s|is|has|_|js|qa)-)?[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*(?:__[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*)?(?:--[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*)?(?:\\[.+\\])?$"
]
```

**Wrong**

```scss
.card_title {
  font-weight: bold;
}
```

**Right**

```scss
.card__title {
  font-weight: bold;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/selector-class-pattern/)

### `selector-id-pattern`

Write IDs in kebab-case: lowercase words with hyphens between them.

**Error**

**Options**

```json
[
  "^([a-z][a-z0-9]*)(-[a-z0-9]+)*$"
]
```

**Wrong**

```scss
#mainMenu {
  display: flex;
}
```

**Right**

```scss
#main-menu {
  display: flex;
}
```

Change the `id` in the HTML too.

[Rule documentation](https://stylelint.io/user-guide/rules/selector-id-pattern/)

### `selector-no-deprecated`

Do not select deprecated elements such as `acronym`, or use deprecated pseudo-classes and pseudo-elements. Use the current ones instead.

**Error**

**Wrong**

```scss
acronym {
  text-decoration: underline dotted;
}
```

**Right**

```scss
abbr {
  text-decoration: underline dotted;
}
```

Replace the `<acronym>` elements in the HTML with `<abbr>` too.

[Rule documentation](https://stylelint.io/user-guide/rules/selector-no-deprecated/)

### `selector-no-unmatchable`

Do not write selectors that can never match. Their styles are never applied.

**Error**

**Wrong**

```scss
.item::before:first-child {
  content: "New";
}
```

**Right**

```scss
.item:first-child::before {
  content: "New";
}
```

A pseudo-element such as `::before` is never a first child. The element that it belongs to can be one.

[Rule documentation](https://stylelint.io/user-guide/rules/selector-no-unmatchable/)

### `selector-no-vendor-prefix`

Write pseudo-classes and pseudo-elements without a vendor prefix. Current browsers support the standard name.

**Error**

**Wrong**

```scss
input::-webkit-input-placeholder {
  color: gray;
}
```

**Right**

```scss
input::placeholder {
  color: gray;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/selector-no-vendor-prefix/)

### `selector-not-notation`

Put all selectors in one `:not()`, separated by commas, instead of several `:not()` in a row.

**Error**

**Options**

```json
[
  "complex"
]
```

**Wrong**

```scss
.tab:not(.is-active):not(.is-disabled) {
  color: gray;
}
```

**Right**

```scss
.tab:not(.is-active, .is-disabled) {
  color: gray;
}
```

Both match the same elements, but Right has a lower specificity, so check that no other rule overrides it now.

[Rule documentation](https://stylelint.io/user-guide/rules/selector-not-notation/)

### `selector-pseudo-class-no-unknown`

Use only pseudo-classes that exist. An unknown name is usually a typo, and the browser ignores the whole rule.

**Error**

**Wrong**

```scss
.link:hovr {
  color: teal;
}
```

**Right**

```scss
.link:hover {
  color: teal;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/selector-pseudo-class-no-unknown/)

### `selector-pseudo-element-colon-notation`

Write pseudo-elements such as `::before` with two colons. One colon is for pseudo-classes such as `:hover`.

**Error**

**Options**

```json
[
  "double"
]
```

**Wrong**

```scss
.required:after {
  content: "*";
}
```

**Right**

```scss
.required::after {
  content: "*";
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/selector-pseudo-element-colon-notation/)

### `selector-pseudo-element-no-unknown`

Use only pseudo-elements that exist. An unknown name is usually a typo, and the browser ignores the whole rule.

**Error**

**Wrong**

```scss
.required::affter {
  content: "*";
}
```

**Right**

```scss
.required::after {
  content: "*";
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/selector-pseudo-element-no-unknown/)

### `selector-type-case`

Write HTML element names in selectors in lowercase.

**Error**

**Options**

```json
[
  "lower"
]
```

**Wrong**

```scss
BUTTON {
  color: navy;
}
```

**Right**

```scss
button {
  color: navy;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/selector-type-case/)

### `selector-type-no-unknown`

Select only elements that exist. An unknown name is usually a typo or a class without its dot.

**Error**

**Options**

```json
[
  true,
  {
    "ignore": [
      "custom-elements"
    ]
  }
]
```

**Wrong**

```scss
buton {
  color: navy;
}
```

**Right**

```scss
button {
  color: navy;
}
```

Custom elements, such as `user-card`, are not reported.

[Rule documentation](https://stylelint.io/user-guide/rules/selector-type-no-unknown/)

### `shorthand-property-no-redundant-values`

Leave out values in a shorthand that the browser fills in by itself, such as a left margin that is equal to the right one.

**Error**

**Wrong**

```scss
.card {
  margin: 1rem 2rem 1rem 2rem;
}
```

**Right**

```scss
.card {
  margin: 1rem 2rem;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/shorthand-property-no-redundant-values/)

### `string-no-newline`

Keep a string on one line. Write a line break inside it as `\A `, because a real one makes the string invalid.

**Error**

**Wrong**

```scss
.hint::after {
  white-space: pre;
  content: "First line
Second line";
}
```

**Right**

```scss
.hint::after {
  white-space: pre;
  content: "First line\A Second line";
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/string-no-newline/)

### `syntax-string-no-invalid`

Use a valid type in the `syntax` of `@property`, such as `<length>` or `<color>`. Otherwise the browser ignores the whole `@property` rule.

**Error**

**Wrong**

```scss
@property --card-gap {
  syntax: "<lenght>";
  inherits: false;
  initial-value: 16px;
}
```

**Right**

```scss
@property --card-gap {
  syntax: "<length>";
  inherits: false;
  initial-value: 16px;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/syntax-string-no-invalid/)

### `value-keyword-case`

Write keywords in values in lowercase.

**Error**

**Options**

```json
[
  "lower"
]
```

**Wrong**

```scss
.menu {
  display: Flex;
}
```

**Right**

```scss
.menu {
  display: flex;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/value-keyword-case/)

### `value-no-vendor-prefix`

Write values without a vendor prefix. Current browsers support the standard value.

**Error**

**Options**

```json
[
  true,
  {
    "ignoreValues": [
      "box",
      "inline-box"
    ]
  }
]
```

**Wrong**

```scss
.header {
  position: -webkit-sticky;
  top: 0;
}
```

**Right**

```scss
.header {
  position: sticky;
  top: 0;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/value-no-vendor-prefix/)

## From stylelint-config-standard-scss

### `color-no-invalid-hex`

Write hex colors with 3, 4, 6 or 8 digits from `0` to `9` and `a` to `f`. Browsers ignore a declaration with any other hex color.

**Error**

**Wrong**

```scss
.card {
  color: #1a2b3;
}
```

**Right**

```scss
.card {
  color: #1a2b3c;
}
```

In a `.scss` file Sass also stops at some of these colors with an error. In a `.css` file the browser ignores the color without an error.

[Rule documentation](https://stylelint.io/user-guide/rules/color-no-invalid-hex/)

### `function-linear-gradient-no-nonstandard-direction`

Write the direction of a gradient as `to` and a side, or as an angle with a unit. Browsers ignore the old form without `to`.

**Error**

**Wrong**

```scss
.banner {
  background: linear-gradient(top, white, gray);
}
```

**Right**

```scss
.banner {
  background: linear-gradient(to bottom, white, gray);
}
```

In the old form, `top` was the side where the gradient starts. With `to bottom` you name the side where it ends.

[Rule documentation](https://stylelint.io/user-guide/rules/function-linear-gradient-no-nonstandard-direction/)

### `scss/at-else-closing-brace-newline-after`

Keep the next `@else` on the same line as the `}` of an `@else if` block. After the last block of the chain, start a new line.

**Error**

**Options**

```json
[
  "always-last-in-chain"
]
```

**Wrong**

```scss
@mixin badge($size) {
  @if $size == small {
    padding: 2px;
  } @else if $size == medium {
    padding: 4px;
  }
  @else {
    padding: 8px;
  }
}
```

**Right**

```scss
@mixin badge($size) {
  @if $size == small {
    padding: 2px;
  } @else if $size == medium {
    padding: 4px;
  } @else {
    padding: 8px;
  }
}
```

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/at-else-closing-brace-newline-after)

### `scss/at-else-closing-brace-space-after`

Put one space between the `}` of an `@else if` block and the next `@else`.

**Error**

**Options**

```json
[
  "always-intermediate"
]
```

**Wrong**

```scss
@mixin badge($size) {
  @if $size == small {
    padding: 2px;
  } @else if $size == medium {
    padding: 4px;
  }@else {
    padding: 8px;
  }
}
```

**Right**

```scss
@mixin badge($size) {
  @if $size == small {
    padding: 2px;
  } @else if $size == medium {
    padding: 4px;
  } @else {
    padding: 8px;
  }
}
```

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/at-else-closing-brace-space-after)

### `scss/at-else-empty-line-before`

Do not put an empty line before `@else`. It belongs to the `@if` above it.

**Error**

**Options**

```json
[
  "never"
]
```

**Wrong**

```scss
@mixin badge($size) {
  @if $size == small {
    padding: 2px;
  }

  @else {
    padding: 4px;
  }
}
```

**Right**

```scss
@mixin badge($size) {
  @if $size == small {
    padding: 2px;
  } @else {
    padding: 4px;
  }
}
```

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/at-else-empty-line-before)

### `scss/at-else-if-parentheses-space-before`

Put one space between `@else if` and an opening parenthesis.

**Error**

**Options**

```json
[
  "always"
]
```

**Wrong**

```scss
@mixin panel($size, $is-open) {
  @if $size == small {
    padding: 4px;
  } @else if($size == medium or $size == large) and $is-open {
    padding: 8px;
  }
}
```

**Right**

```scss
@mixin panel($size, $is-open) {
  @if $size == small {
    padding: 4px;
  } @else if ($size == medium or $size == large) and $is-open {
    padding: 8px;
  }
}
```

Parentheses around the whole condition are not needed, and `scss/at-rule-conditional-no-parentheses` reports them.

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/at-else-if-parentheses-space-before)

### `scss/at-extend-no-missing-placeholder`

Extend a placeholder such as `%button`, not a class or an element. Extending a class also copies every other selector that contains it, which can add a lot of CSS you did not expect.

**Error**

**Wrong**

```scss
.button {
  padding: 8px;
}

.button-primary {
  @extend .button;

  color: blue;
}
```

**Right**

```scss
%button {
  padding: 8px;
}

.button {
  @extend %button;
}

.button-primary {
  @extend %button;

  color: blue;
}
```

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/at-extend-no-missing-placeholder)

### `scss/at-function-parentheses-space-before`

Do not put a space between the name of a function and its parentheses.

**Error**

**Options**

```json
[
  "never"
]
```

**Wrong**

```scss
@function grid-gap ($count) {
  @return $count * 8px;
}
```

**Right**

```scss
@function grid-gap($count) {
  @return $count * 8px;
}
```

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/at-function-parentheses-space-before)

### `scss/at-function-pattern`

Write the names of Sass functions in kebab-case: lowercase words joined with hyphens.

**Error**

**Options**

```json
[
  "^(-?[a-z][a-z0-9]*)(-[a-z0-9]+)*$"
]
```

**Wrong**

```scss
@function gridGap($count) {
  @return $count * 8px;
}

.grid {
  gap: gridGap(2);
}
```

**Right**

```scss
@function grid-gap($count) {
  @return $count * 8px;
}

.grid {
  gap: grid-gap(2);
}
```

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/at-function-pattern)

### `scss/at-if-closing-brace-newline-after`

Keep `@else` on the same line as the `}` of the `@if` block. If no `@else` follows, start a new line after the `}`.

**Error**

**Options**

```json
[
  "always-last-in-chain"
]
```

**Wrong**

```scss
@mixin badge($size) {
  @if $size == small {
    padding: 2px;
  }
  @else {
    padding: 4px;
  }
}
```

**Right**

```scss
@mixin badge($size) {
  @if $size == small {
    padding: 2px;
  } @else {
    padding: 4px;
  }
}
```

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/at-if-closing-brace-newline-after)

### `scss/at-if-closing-brace-space-after`

Put one space between the `}` of an `@if` block and the `@else` that follows.

**Error**

**Options**

```json
[
  "always-intermediate"
]
```

**Wrong**

```scss
@mixin badge($size) {
  @if $size == small {
    padding: 2px;
  }@else {
    padding: 4px;
  }
}
```

**Right**

```scss
@mixin badge($size) {
  @if $size == small {
    padding: 2px;
  } @else {
    padding: 4px;
  }
}
```

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/at-if-closing-brace-space-after)

### `scss/at-if-no-null`

Do not compare with `null` in `@if`. Write `@if $color` instead of `$color != null`, and `@if not $color` instead of `$color == null`.

**Error**

**Wrong**

```scss
@mixin card($color: null) {
  @if $color != null {
    color: $color;
  }
}
```

**Right**

```scss
@mixin card($color: null) {
  @if $color {
    color: $color;
  }
}
```

After this change `false` gives the same result as `null`. Every other value, also `0` and an empty string, counts as true.

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/at-if-no-null)

### `scss/at-mixin-argumentless-call-parentheses`

Leave out the empty parentheses when you include a mixin without arguments.

**Error**

**Options**

```json
[
  "never"
]
```

**Wrong**

```scss
@mixin card-shadow {
  box-shadow: 0 2px 4px gray;
}

.card {
  @include card-shadow();
}
```

**Right**

```scss
@mixin card-shadow {
  box-shadow: 0 2px 4px gray;
}

.card {
  @include card-shadow;
}
```

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/at-mixin-argumentless-call-parentheses)

### `scss/at-mixin-parentheses-space-before`

Do not put a space between the name of a mixin and its parentheses.

**Error**

**Options**

```json
[
  "never"
]
```

**Wrong**

```scss
@mixin card-padding ($size) {
  padding: $size;
}
```

**Right**

```scss
@mixin card-padding($size) {
  padding: $size;
}
```

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/at-mixin-parentheses-space-before)

### `scss/at-mixin-pattern`

Write the names of mixins in kebab-case: lowercase words joined with hyphens.

**Error**

**Options**

```json
[
  "^(-?[a-z][a-z0-9]*)(-[a-z0-9]+)*$"
]
```

**Wrong**

```scss
@mixin cardShadow {
  box-shadow: 0 2px 4px gray;
}

.card {
  @include cardShadow;
}
```

**Right**

```scss
@mixin card-shadow {
  box-shadow: 0 2px 4px gray;
}

.card {
  @include card-shadow;
}
```

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/at-mixin-pattern)

### `scss/at-rule-conditional-no-parentheses`

Leave out the parentheses around the whole condition of `@if`, `@else if` and `@while`. Sass does not need them.

**Error**

**Wrong**

```scss
@mixin columns($count) {
  @if ($count > 1) {
    display: grid;
  }
}
```

**Right**

```scss
@mixin columns($count) {
  @if $count > 1 {
    display: grid;
  }
}
```

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/at-rule-conditional-no-parentheses)

### `scss/at-rule-no-unknown`

Use only at-rules that CSS or Sass knows. Sass does not stop at a typo: it copies the unknown at-rule into the CSS, where browsers ignore it.

**Error**

**Wrong**

```scss
@mixin card-shadow {
  box-shadow: 0 2px 4px gray;
}

.card {
  @inculde card-shadow;
}
```

**Right**

```scss
@mixin card-shadow {
  box-shadow: 0 2px 4px gray;
}

.card {
  @include card-shadow;
}
```

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/at-rule-no-unknown)

### `scss/comment-no-empty`

Delete comments without text, or write the text.

**Error**

**Wrong**

```scss
// Space between two cards
//
$card-gap: 8px;
```

**Right**

```scss
// Space between two cards
$card-gap: 8px;
```

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/comment-no-empty)

### `scss/declaration-nested-properties-no-divided-groups`

Put all nested properties with the same prefix into one group.

**Error**

**Wrong**

```scss
.title {
  font: {
    family: serif;
  }
  font: {
    size: 24px;
  }
}
```

**Right**

```scss
.title {
  font: {
    family: serif;
    size: 24px;
  }
}
```

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/declaration-nested-properties-no-divided-groups)

### `scss/dollar-variable-colon-space-after`

Put one space after the colon of a Sass variable.

**Error**

**Options**

```json
[
  "always-single-line"
]
```

**Wrong**

```scss
$card-gap:8px;

.card {
  gap: $card-gap;
}
```

**Right**

```scss
$card-gap: 8px;

.card {
  gap: $card-gap;
}
```

A value that spans several lines may start on the line after the colon.

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/dollar-variable-colon-space-after)

### `scss/dollar-variable-colon-space-before`

Do not put a space before the colon of a Sass variable.

**Error**

**Options**

```json
[
  "never"
]
```

**Wrong**

```scss
$card-gap : 8px;

.card {
  gap: $card-gap;
}
```

**Right**

```scss
$card-gap: 8px;

.card {
  gap: $card-gap;
}
```

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/dollar-variable-colon-space-before)

### `scss/dollar-variable-empty-line-before`

Put an empty line before a Sass variable, so that a group of variables stands apart. Do not put one between two variables or before a variable that comes first in a block.

**Error**

**Options**

```json
[
  "always",
  {
    "except": [
      "after-dollar-variable",
      "first-nested"
    ],
    "ignore": [
      "after-comment",
      "inside-single-line-block"
    ]
  }
]
```

**Wrong**

```scss
@use 'sass:math';
$page-width: 960px;
$column-width: math.div($page-width, 3);
```

**Right**

```scss
@use 'sass:math';

$page-width: 960px;
$column-width: math.div($page-width, 3);
```

A variable directly after a comment can have an empty line before it or not.

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/dollar-variable-empty-line-before)

### `scss/dollar-variable-no-missing-interpolation`

Write `#{$name}` when you use a Sass variable in a custom property or in a name, such as the name in `@keyframes`. Sass does not replace a plain `$name` there, so the text `$name` ends up in the CSS.

**Error**

**Wrong**

```scss
$brand-color: green;

:root {
  --brand-color: $brand-color;
}
```

**Right**

```scss
$brand-color: green;

:root {
  --brand-color: #{$brand-color};
}
```

The rule also reports a variable with quoted text in properties such as `animation-name`. There Sass fills in the value but keeps the quotes, and `#{$name}` removes them.

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/dollar-variable-no-missing-interpolation)

### `scss/dollar-variable-pattern`

Write the names of Sass variables in kebab-case: lowercase words joined with hyphens.

**Error**

**Options**

```json
[
  "^(-?[a-z][a-z0-9]*)(-[a-z0-9]+)*$"
]
```

**Wrong**

```scss
$cardGap: 8px;

.card {
  gap: $cardGap;
}
```

**Right**

```scss
$card-gap: 8px;

.card {
  gap: $card-gap;
}
```

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/dollar-variable-pattern)

### `scss/double-slash-comment-empty-line-before`

Put an empty line before a `//` comment, so that it is clear which code it belongs to.

**Error**

**Options**

```json
[
  "always",
  {
    "except": [
      "first-nested"
    ],
    "ignore": [
      "between-comments",
      "stylelint-commands"
    ]
  }
]
```

**Wrong**

```scss
.menu {
  position: absolute;
  // Keeps the menu above the page header
  z-index: 10;
}
```

**Right**

```scss
.menu {
  position: absolute;

  // Keeps the menu above the page header
  z-index: 10;
}
```

No empty line is needed between two comments or for a comment at the end of a line of code. A comment that comes first in a block must not have one.

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/double-slash-comment-empty-line-before)

### `scss/double-slash-comment-whitespace-inside`

Put a space after the slashes of a `//` comment.

**Error**

**Options**

```json
[
  "always"
]
```

**Wrong**

```scss
//Space between two cards
$card-gap: 8px;
```

**Right**

```scss
// Space between two cards
$card-gap: 8px;
```

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/double-slash-comment-whitespace-inside)

### `scss/function-quote-no-quoted-strings-inside`

Do not call `quote()` on text that already has quotes. The call changes nothing.

**Error**

**Wrong**

```scss
$heading-font: quote('Open Sans');

.title {
  font-family: $heading-font, sans-serif;
}
```

**Right**

```scss
$heading-font: 'Open Sans';

.title {
  font-family: $heading-font, sans-serif;
}
```

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/function-quote-no-quoted-strings-inside)

### `scss/function-unquote-no-unquoted-strings-inside`

Do not call `unquote()` on text that has no quotes. The call changes nothing.

**Error**

**Wrong**

```scss
$title-align: unquote(center);

.title {
  text-align: $title-align;
}
```

**Right**

```scss
$title-align: center;

.title {
  text-align: $title-align;
}
```

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/function-unquote-no-unquoted-strings-inside)

### `scss/load-no-partial-leading-underscore`

Leave out the underscore at the start of the file name when you load a Sass file. Sass finds `_theme.scss` when you write `theme`.

**Error**

**Wrong**

```scss
@use '_theme';

.card {
  color: theme.$text-color;
}
```

**Right**

```scss
@use 'theme';

.card {
  color: theme.$text-color;
}
```

The file itself keeps its name `_theme.scss`.

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/load-no-partial-leading-underscore)

### `scss/load-partial-extension`

Leave out `.scss` when you load a Sass file. Sass finds the file without it.

**Error**

**Options**

```json
[
  "never"
]
```

**Wrong**

```scss
@use 'theme.scss';

.card {
  color: theme.$text-color;
}
```

**Right**

```scss
@use 'theme';

.card {
  color: theme.$text-color;
}
```

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/load-partial-extension)

### `scss/no-duplicate-mixins`

Give each mixin in a file its own name. With two mixins of the same name, the second one replaces the first without an error.

**Error**

**Wrong**

```scss
@mixin card {
  padding: 8px;
}

@mixin card {
  padding: 16px;
}
```

**Right**

```scss
@mixin card {
  padding: 8px;
}

@mixin card-wide {
  padding: 16px;
}
```

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/no-duplicate-mixins)

### `scss/no-global-function-names`

Load the Sass module and call its function, such as `map.get()` instead of `map-get()`. The global functions are deprecated and will be removed in Dart Sass 3.

**Error**

**Wrong**

```scss
$sizes: (
  small: 4px,
  large: 8px
);

.card {
  padding: map-get($sizes, large);
}
```

**Right**

```scss
@use 'sass:map';

$sizes: (
  small: 4px,
  large: 8px
);

.card {
  padding: map.get($sizes, large);
}
```

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/no-global-function-names)

### `scss/operator-no-newline-after`

Do not break the line after an operator such as `+` or `*`.

**Error**

**Wrong**

```scss
$menu-width: 200px;
$menu-gap: 16px;

.page {
  margin-left: $menu-width +
    $menu-gap;
}
```

**Right**

```scss
$menu-width: 200px;
$menu-gap: 16px;

.page {
  margin-left: $menu-width + $menu-gap;
}
```

Because of `scss/operator-no-newline-before`, the line cannot break on the other side of the operator either. Store parts of a long calculation in variables.

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/operator-no-newline-after)

### `scss/operator-no-newline-before`

Do not break the line before an operator such as `+` or `*`.

**Error**

**Wrong**

```scss
$menu-width: 200px;
$menu-gap: 16px;

.page {
  margin-left: $menu-width
    + $menu-gap;
}
```

**Right**

```scss
$menu-width: 200px;
$menu-gap: 16px;

.page {
  margin-left: $menu-width + $menu-gap;
}
```

Because of `scss/operator-no-newline-after`, the line cannot break on the other side of the operator either. Store parts of a long calculation in variables.

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/operator-no-newline-before)

### `scss/operator-no-unspaced`

Put one space before and after an operator such as `+` or `*`.

**Error**

**Wrong**

```scss
$menu-width: 200px;
$menu-gap: 16px;

.page {
  margin-left: $menu-width+$menu-gap;
}
```

**Right**

```scss
$menu-width: 200px;
$menu-gap: 16px;

.page {
  margin-left: $menu-width + $menu-gap;
}
```

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/operator-no-unspaced)

### `scss/percent-placeholder-pattern`

Write the names of placeholders in kebab-case: lowercase words joined with hyphens.

**Error**

**Options**

```json
[
  "^(-?[a-z][a-z0-9]*)(-[a-z0-9]+)*$"
]
```

**Wrong**

```scss
%boxPadding {
  padding: 8px;
}

.card {
  @extend %boxPadding;
}
```

**Right**

```scss
%box-padding {
  padding: 8px;
}

.card {
  @extend %box-padding;
}
```

[Rule documentation](https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/percent-placeholder-pattern)

### `unit-no-unknown`

Use only units that exist in CSS. An unknown unit is usually a typo, and browsers ignore the whole declaration.

**Error**

**Wrong**

```scss
.card {
  padding: 16xp;
}
```

**Right**

```scss
.card {
  padding: 16px;
}
```

[Rule documentation](https://stylelint.io/user-guide/rules/unit-no-unknown/)

## From stylelint-config-recess-order

### `order/properties-order`

Write the properties of a rule in a fixed order: first position, then layout and size, then fonts and text, then backgrounds and borders.

**Error**

**Options**

See [`packages/lint-suite/src/stylelint.ts`](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/lint-suite/src/stylelint.ts)

**Wrong**

```scss
.badge {
  color: white;
  font-size: 12px;
  padding: 4px;
  display: flex;
  top: 0;
  position: absolute;
}
```

**Right**

```scss
.badge {
  position: absolute;
  top: 0;
  display: flex;
  padding: 4px;
  font-size: 12px;
  color: white;
}
```

You do not have to learn the order: `stylelint --fix` sorts the properties.

[Rule documentation](https://github.com/hudochenkov/stylelint-order/blob/master/rules/properties-order/README.md)
