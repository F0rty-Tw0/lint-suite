# Stylelint

<!-- Generated file. Edit the examples in shared/rule-docs/src/examples, then run: node --conditions=development shared/rule-docs/src/build-rule-docs.ts -->

This preset checks `.css` and `.scss` files, and the inline `styles` of Angular components.

- [From stylelint-config-standard](#from-stylelint-config-standard)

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
