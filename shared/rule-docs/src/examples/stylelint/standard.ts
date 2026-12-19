import type { RuleExample } from '../../common/rule-docs.type.ts';

export const STYLELINT_STANDARD_EXAMPLES: RuleExample[] = [
  {
    rule: 'alpha-value-notation',
    summary:
      'Write the alpha value of a color as a percentage. Write `opacity` and similar properties, such as `fill-opacity`, as a number.',
    wrong: `.overlay {
  background-color: rgb(0 0 0 / 0.5);
  opacity: 90%;
}
`,
    right: `.overlay {
  background-color: rgb(0 0 0 / 50%);
  opacity: 0.9;
}
`
  },
  {
    rule: 'at-rule-empty-line-before',
    summary:
      'Put an empty line before an at-rule such as `@media`. Leave it out when the at-rule comes first in a block, or when two at-rules without a block follow each other, such as two `@include` lines.',
    wrong: `.menu {
  display: none;
}
@media (width >= 40rem) {
  .menu {
    display: flex;
  }
}
`,
    right: `.menu {
  display: none;
}

@media (width >= 40rem) {
  .menu {
    display: flex;
  }
}
`
  },
  {
    rule: 'at-rule-no-deprecated',
    summary:
      'Do not use at-rules that were removed from CSS, such as `@nest` and `@viewport`. Nested selectors work without `@nest`.',
    wrong: `.card {
  @nest .dark-theme & {
    color: white;
  }
}
`,
    right: `.card {
  .dark-theme & {
    color: white;
  }
}
`
  },
  {
    rule: 'at-rule-no-vendor-prefix',
    summary:
      'Write at-rules such as `@keyframes` without a vendor prefix. Current browsers support the standard name.',
    wrong: `@-webkit-keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
`,
    right: `@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
`
  },
  {
    rule: 'block-no-empty',
    summary:
      'Do not leave a block empty. Add the missing declarations or delete the rule.',
    wrong: `.card {
  color: navy;
}

.card:hover {
}
`,
    right: `.card {
  color: navy;
}
`
  },
  {
    rule: 'block-no-redundant-nested-style-rules',
    summary:
      'Do not wrap declarations in a nested `& { }` block. Write them directly in the parent rule.',
    wrong: `.card {
  & {
    color: navy;
  }
}
`,
    right: `.card {
  color: navy;
}
`
  },
  {
    rule: 'color-function-alias-notation',
    summary:
      'Use `rgb()` and `hsl()` instead of `rgba()` and `hsla()`. They accept an alpha value too.',
    wrong: `.overlay {
  background-color: rgba(0 0 0 / 50%);
}
`,
    right: `.overlay {
  background-color: rgb(0 0 0 / 50%);
}
`
  },
  {
    rule: 'color-function-notation',
    summary:
      'Separate the values in a color function with spaces instead of commas. Put a slash before the alpha value.',
    wrong: `.overlay {
  background-color: rgb(0, 0, 0, 50%);
}
`,
    right: `.overlay {
  background-color: rgb(0 0 0 / 50%);
}
`
  },
  {
    rule: 'color-hex-length',
    summary: 'Use the short form of a hex color when there is one.',
    wrong: `.card {
  color: #ffffff;
}
`,
    right: `.card {
  color: #fff;
}
`
  },
  {
    rule: 'comment-empty-line-before',
    summary:
      'Put an empty line before a `/* */` comment, unless it comes first in a block.',
    wrong: `.header {
  color: navy;
}
/* Shown on every page */
.footer {
  color: gray;
}
`,
    right: `.header {
  color: navy;
}

/* Shown on every page */
.footer {
  color: gray;
}
`
  },
  {
    rule: 'comment-whitespace-inside',
    summary: 'Put a space after `/*` and before `*/`.',
    wrong: `/*Main navigation*/
.menu {
  display: flex;
}
`,
    right: `/* Main navigation */
.menu {
  display: flex;
}
`
  },
  {
    rule: 'container-name-pattern',
    summary:
      'Write container names in kebab-case: lowercase words with hyphens between them.',
    wrong: `.products {
  container: productList / inline-size;
}

@container productList (width >= 20rem) {
  .card {
    display: flex;
  }
}
`,
    right: `.products {
  container: product-list / inline-size;
}

@container product-list (width >= 20rem) {
  .card {
    display: flex;
  }
}
`
  },
  {
    rule: 'custom-media-pattern',
    summary:
      'Write the names of custom media queries in kebab-case: lowercase words with hyphens between them.',
    wrong: `@custom-media --wideScreen (width >= 64rem);

@media (--wideScreen) {
  .menu {
    display: flex;
  }
}
`,
    right: `@custom-media --wide-screen (width >= 64rem);

@media (--wide-screen) {
  .menu {
    display: flex;
  }
}
`,
    note: 'Not every browser supports `@custom-media`. A build tool such as PostCSS can replace it with normal media queries.'
  },
  {
    rule: 'custom-property-empty-line-before',
    summary:
      'Put an empty line between a normal declaration and a custom property that follows it. Do not put one before the first custom property in a block or between two custom properties.',
    wrong: `.card {
  color: navy;
  --card-gap: 1rem;

  --card-radius: 4px;
}
`,
    right: `.card {
  color: navy;

  --card-gap: 1rem;
  --card-radius: 4px;
}
`
  },
  {
    rule: 'custom-property-no-missing-var-function',
    summary:
      'Read a custom property with `var()`. Without it the browser ignores the declaration.',
    wrong: `:root {
  --brand-color: navy;
}

.link {
  color: --brand-color;
}
`,
    right: `:root {
  --brand-color: navy;
}

.link {
  color: var(--brand-color);
}
`,
    note: 'With this preset, the rule only reports custom properties that are declared in the same file.'
  },
  {
    rule: 'custom-property-pattern',
    summary:
      'Write the names of custom properties in kebab-case: lowercase words with hyphens between them.',
    wrong: `:root {
  --brandColor: navy;
}
`,
    right: `:root {
  --brand-color: navy;
}
`
  },
  {
    rule: 'declaration-block-no-duplicate-custom-properties',
    summary:
      'Set each custom property only once in a block. The last value wins, so the earlier one has no effect.',
    wrong: `:root {
  --brand-color: navy;
  --text-color: black;
  --brand-color: teal;
}
`,
    right: `:root {
  --text-color: black;
  --brand-color: teal;
}
`
  },
  {
    rule: 'declaration-block-no-duplicate-properties',
    summary:
      'Set each property only once in a block. The last value wins, so the earlier one has no effect.',
    wrong: `.card {
  color: navy;
  background-color: white;
  color: teal;
}
`,
    right: `.card {
  color: teal;
  background-color: white;
}
`,
    note: 'A fallback for older browsers is allowed when both lines follow each other and use different syntax, such as `height: 100vh` and then `height: 100dvh`.'
  },
  {
    rule: 'declaration-block-no-redundant-longhand-properties',
    summary:
      'Use the shorthand property when you set all of its parts, such as `padding` for all four sides.',
    wrong: `.card {
  padding-top: 1rem;
  padding-right: 2rem;
  padding-bottom: 1rem;
  padding-left: 2rem;
}
`,
    right: `.card {
  padding: 1rem 2rem;
}
`
  },
  {
    rule: 'declaration-block-no-shorthand-property-overrides',
    summary:
      'Write a shorthand property before its longhand properties. A shorthand that comes later resets them.',
    wrong: `.card {
  padding-left: 2rem;
  padding: 1rem;
}
`,
    right: `.card {
  padding: 1rem;
  padding-left: 2rem;
}
`,
    note: 'In Wrong the left padding is `1rem`, in Right it is `2rem`.'
  },
  {
    rule: 'declaration-empty-line-before',
    summary:
      'Put an empty line before a declaration that follows something else, such as a custom property or a nested block. Do not put one before the first declaration in a block or between two declarations.',
    wrong: `.card {
  --card-gap: 1rem;
  display: grid;

  gap: var(--card-gap);
}
`,
    right: `.card {
  --card-gap: 1rem;

  display: grid;
  gap: var(--card-gap);
}
`
  },
  {
    rule: 'declaration-property-value-keyword-no-deprecated',
    summary:
      'Do not use deprecated keywords as values. Use the current keyword instead.',
    wrong: `.sidebar {
  overflow: overlay;
}
`,
    right: `.sidebar {
  overflow: auto;
}
`
  },
  {
    rule: 'font-family-name-quotes',
    summary:
      'Put quotes around font names that contain spaces, digits or punctuation other than hyphens. Write other font names, such as `Arial`, without quotes.',
    wrong: `.title {
  font-family: Open Sans, "Arial", sans-serif;
}
`,
    right: `.title {
  font-family: "Open Sans", Arial, sans-serif;
}
`
  },
  {
    rule: 'font-family-no-duplicate-names',
    summary: 'List each font only once in a font list.',
    wrong: `.title {
  font-family: Arial, Helvetica, Arial, sans-serif;
}
`,
    right: `.title {
  font-family: Arial, Helvetica, sans-serif;
}
`
  },
  {
    rule: 'font-family-no-missing-generic-family-keyword',
    summary:
      'End a font list with a generic family such as `sans-serif`, `serif` or `monospace`. The browser uses it when none of the other fonts is available.',
    wrong: `.title {
  font-family: Helvetica, Arial;
}
`,
    right: `.title {
  font-family: Helvetica, Arial, sans-serif;
}
`
  },
  {
    rule: 'function-calc-no-unspaced-operator',
    summary:
      'Put a space on both sides of `+` and `-` in `calc()` and other math functions. Without the spaces the browser ignores the declaration.',
    wrong: `.content {
  width: calc(100% -2rem);
}
`,
    right: `.content {
  width: calc(100% - 2rem);
}
`
  },
  {
    rule: 'function-name-case',
    summary:
      'Write function names in lowercase. Names such as `translateX` keep their capital letters.',
    wrong: `.content {
  width: Calc(100% - 2rem);
}
`,
    right: `.content {
  width: calc(100% - 2rem);
}
`
  },
  {
    rule: 'function-url-quotes',
    summary: 'Put quotes around the address in `url()`.',
    wrong: `.logo {
  background-image: url(images/logo.svg);
}
`,
    right: `.logo {
  background-image: url("images/logo.svg");
}
`
  },
  {
    rule: 'hue-degree-notation',
    summary: 'Write the hue of a color with the unit `deg`.',
    wrong: `.link {
  color: hsl(210 80% 40%);
}
`,
    right: `.link {
  color: hsl(210deg 80% 40%);
}
`
  },
  {
    rule: 'import-notation',
    summary: 'Write the path of an `@import` as a string, without `url()`.',
    wrong: `@import url("reset.css");
`,
    right: `@import "reset.css";
`,
    note: 'In `.scss` files, add `.css` to a path such as `url("theme")`. Without it, Sass loads a Sass file called `theme` instead.'
  },
  {
    rule: 'keyframe-block-no-duplicate-selectors',
    summary:
      'Write each step of an animation only once. Put all declarations of the step in one block.',
    wrong: `@keyframes slide-in {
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
`,
    right: `@keyframes slide-in {
  0% {
    opacity: 0;
    transform: translateX(-100%);
  }

  100% {
    opacity: 1;
    transform: none;
  }
}
`
  },
  {
    rule: 'keyframe-declaration-no-important',
    summary:
      'Do not use `!important` inside `@keyframes`. Browsers ignore a declaration that has it there.',
    wrong: `@keyframes fade-in {
  from {
    opacity: 0 !important;
  }
}
`,
    right: `@keyframes fade-in {
  from {
    opacity: 0;
  }
}
`
  },
  {
    rule: 'keyframe-selector-notation',
    summary:
      'Use percentages for all steps of an animation that has steps in between. Use `from` and `to` only when the animation has no other steps.',
    wrong: `@keyframes pulse {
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
`,
    right: `@keyframes pulse {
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
`
  },
  {
    rule: 'keyframes-name-pattern',
    summary:
      'Write animation names in kebab-case: lowercase words with hyphens between them.',
    wrong: `.dialog {
  animation: fadeIn 200ms;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
}
`,
    right: `.dialog {
  animation: fade-in 200ms;
}

@keyframes fade-in {
  from {
    opacity: 0;
  }
}
`
  },
  {
    rule: 'layer-name-pattern',
    summary:
      'Write layer names in kebab-case: lowercase words with hyphens between them. A dot may separate the name of a nested layer.',
    wrong: `@layer baseStyles {
  a {
    color: navy;
  }
}
`,
    right: `@layer base-styles {
  a {
    color: navy;
  }
}
`
  },
  {
    rule: 'length-zero-no-unit',
    summary:
      'Write a length of zero without a unit. Zero is the same length in every unit.',
    wrong: `.card {
  margin: 0px;
}
`,
    right: `.card {
  margin: 0;
}
`
  },
  {
    rule: 'lightness-notation',
    summary:
      'Write the lightness in `oklch()`, `oklab()`, `lch()` and `lab()` as a percentage.',
    wrong: `.link {
  color: oklch(0.5 0.15 250deg);
}
`,
    right: `.link {
  color: oklch(50% 0.15 250deg);
}
`
  },
  {
    rule: 'media-feature-name-no-unknown',
    summary:
      'Use only media features that exist. An unknown name is usually a typo, and the styles inside are then never applied.',
    wrong: `@media (prefers-color-sheme: dark) {
  .card {
    color: white;
  }
}
`,
    right: `@media (prefers-color-scheme: dark) {
  .card {
    color: white;
  }
}
`
  },
  {
    rule: 'media-feature-name-no-vendor-prefix',
    summary:
      'Do not use media features with a vendor prefix. Use `resolution` to check for high-density screens.',
    wrong: `@media (-webkit-min-device-pixel-ratio: 2) {
  .logo {
    background-image: url("logo-large.png");
  }
}
`,
    right: `@media (resolution >= 2dppx) {
  .logo {
    background-image: url("logo-large.png");
  }
}
`,
    note: 'Make this change by hand. `stylelint --fix` only removes the prefix, and `min-device-pixel-ratio` is not a standard media feature.'
  },
  {
    rule: 'media-feature-range-notation',
    summary:
      'Compare sizes in media queries with `>=`, `<=`, `>` and `<` instead of the prefixes `min-` and `max-`.',
    wrong: `@media (min-width: 40rem) {
  .menu {
    display: flex;
  }
}
`,
    right: `@media (width >= 40rem) {
  .menu {
    display: flex;
  }
}
`
  },
  {
    rule: 'media-type-no-deprecated',
    summary:
      'Do not use deprecated media types such as `projection`, `handheld` and `tv`. They never match, so use `screen`, `print` or `all`, or check a media feature such as `width`.',
    wrong: `@media screen, projection {
  .menu {
    display: flex;
  }
}
`,
    right: `@media screen {
  .menu {
    display: flex;
  }
}
`
  },
  {
    rule: 'named-grid-areas-no-invalid',
    summary:
      'Give every row of a named grid the same number of cells, and let each area form one rectangle. Otherwise the browser ignores the declaration.',
    wrong: `.page {
  display: grid;
  grid-template-areas:
    "header header"
    "main";
}
`,
    right: `.page {
  display: grid;
  grid-template-areas:
    "header header"
    "main main";
}
`
  },
  {
    rule: 'nesting-selector-no-missing-scoping-root',
    summary:
      'Use `&` only inside another rule. At the top level of a file it has no parent selector to stand for.',
    wrong: `.button {
  color: navy;
}

&:hover {
  color: teal;
}
`,
    right: `.button {
  color: navy;

  &:hover {
    color: teal;
  }
}
`
  },
  {
    rule: 'no-duplicate-at-import-rules',
    summary: 'Import each stylesheet only once.',
    wrong: `@import "reset.css";
@import "theme.css";
@import "reset.css";
`,
    right: `@import "reset.css";
@import "theme.css";
`
  },
  {
    rule: 'no-empty-source',
    summary: 'Do not keep an empty stylesheet. Add styles or delete the file.',
    wrong: '',
    right: `.card {
  color: navy;
}
`,
    note: 'The file in Wrong is empty.'
  },
  {
    rule: 'no-invalid-double-slash-comments',
    summary:
      'Write comments in `.css` files as `/* */`. CSS has no `//` comments, so the browser drops the rule that follows.',
    wrong: {
      'menu.css': `// Main navigation
.menu {
  display: flex;
}
`
    },
    right: {
      'menu.css': `/* Main navigation */
.menu {
  display: flex;
}
`
    },
    note: 'You will not see a report for Wrong. This preset reads every file as SCSS, where `//` comments are valid, so look for them in `.css` files yourself.',
    untested:
      'reported nothing: the preset parses all files with postcss-scss, which reads `//` as a comment'
  },
  {
    rule: 'no-invalid-position-at-import-rule',
    summary:
      'Put `@import` above all other styles. Browsers ignore an import that comes after a style rule.',
    wrong: `.menu {
  display: flex;
}

@import "theme.css";
`,
    right: `@import "theme.css";

.menu {
  display: flex;
}
`
  },
  {
    rule: 'no-invalid-position-declaration',
    summary:
      'Put every declaration inside a rule with a selector. Browsers ignore a declaration that stands directly in the file or in a top-level `@media` block.',
    wrong: `@media (width >= 40rem) {
  display: flex;
}
`,
    right: `@media (width >= 40rem) {
  .menu {
    display: flex;
  }
}
`
  },
  {
    rule: 'no-irregular-whitespace',
    summary:
      'Use only normal spaces, tabs and line breaks. Special spaces often come from copied text, and CSS does not treat most of them as spaces.',
    wrong: `.card {
  margin: 1rem\u00A0auto;
}
`,
    right: `.card {
  margin: 1rem auto;
}
`,
    note: 'Both sides look the same. Wrong has a no-break space (`U+00A0`) between `1rem` and `auto`, so the browser ignores the declaration. Typing the space again fixes it.'
  },
  {
    rule: 'number-max-precision',
    summary: 'Write at most 4 digits after the decimal point.',
    wrong: `.column {
  width: 33.333333%;
}
`,
    right: `.column {
  width: 33.3333%;
}
`
  },
  {
    rule: 'property-no-deprecated',
    summary:
      'Do not use deprecated properties. Use the current property instead.',
    wrong: `.gallery {
  display: grid;
  grid-gap: 1rem;
}
`,
    right: `.gallery {
  display: grid;
  gap: 1rem;
}
`
  },
  {
    rule: 'property-no-unknown',
    summary:
      'Use only properties that exist. An unknown name is usually a typo, and the browser ignores the declaration.',
    wrong: `.card {
  backgroud-color: white;
}
`,
    right: `.card {
  background-color: white;
}
`
  },
  {
    rule: 'property-no-vendor-prefix',
    summary:
      'Write properties without a vendor prefix. If you support browsers that need one, let a tool such as Autoprefixer add it.',
    wrong: `.card {
  -webkit-transform: rotate(3deg);
}
`,
    right: `.card {
  transform: rotate(3deg);
}
`,
    note: 'The rule also reports prefixes that some browsers still need, such as `-webkit-user-select` in Safari. Check your browsers before you remove one.'
  },
  {
    rule: 'rule-empty-line-before',
    summary:
      'Put an empty line before a rule that has several lines, unless it comes first in a block.',
    wrong: `.header {
  color: navy;
}
.footer {
  color: gray;
}
`,
    right: `.header {
  color: navy;
}

.footer {
  color: gray;
}
`
  },
  {
    rule: 'selector-anb-no-unmatchable',
    summary:
      'Do not use `:nth-child(0)` or similar selectors that never match. Counting starts at 1.',
    wrong: `li:nth-child(0) {
  font-weight: bold;
}
`,
    right: `li:nth-child(1) {
  font-weight: bold;
}
`
  },
  {
    rule: 'selector-attribute-quotes',
    summary: 'Put quotes around the value in an attribute selector.',
    wrong: `input[type=email] {
  color: navy;
}
`,
    right: `input[type="email"] {
  color: navy;
}
`
  },
  {
    rule: 'selector-class-pattern',
    summary:
      'Name classes in BEM style: `block__element--modifier`, with single hyphens between words. A short prefix such as `c-`, `is-` or `js-` is allowed.',
    wrong: `.card_title {
  font-weight: bold;
}
`,
    right: `.card__title {
  font-weight: bold;
}
`
  },
  {
    rule: 'selector-id-pattern',
    summary:
      'Write IDs in kebab-case: lowercase words with hyphens between them.',
    wrong: `#mainMenu {
  display: flex;
}
`,
    right: `#main-menu {
  display: flex;
}
`,
    note: 'Change the `id` in the HTML too.'
  },
  {
    rule: 'selector-no-deprecated',
    summary:
      'Do not select deprecated elements such as `acronym`, or use deprecated pseudo-classes and pseudo-elements. Use the current ones instead.',
    wrong: `acronym {
  text-decoration: underline dotted;
}
`,
    right: `abbr {
  text-decoration: underline dotted;
}
`,
    note: 'Replace the `<acronym>` elements in the HTML with `<abbr>` too.'
  },
  {
    rule: 'selector-no-unmatchable',
    summary:
      'Do not write selectors that can never match. Their styles are never applied.',
    wrong: `.item::before:first-child {
  content: "New";
}
`,
    right: `.item:first-child::before {
  content: "New";
}
`,
    note: 'A pseudo-element such as `::before` is never a first child. The element that it belongs to can be one.'
  },
  {
    rule: 'selector-no-vendor-prefix',
    summary:
      'Write pseudo-classes and pseudo-elements without a vendor prefix. Current browsers support the standard name.',
    wrong: `input::-webkit-input-placeholder {
  color: gray;
}
`,
    right: `input::placeholder {
  color: gray;
}
`
  },
  {
    rule: 'selector-not-notation',
    summary:
      'Put all selectors in one `:not()`, separated by commas, instead of several `:not()` in a row.',
    wrong: `.tab:not(.is-active):not(.is-disabled) {
  color: gray;
}
`,
    right: `.tab:not(.is-active, .is-disabled) {
  color: gray;
}
`,
    note: 'Both match the same elements, but Right has a lower specificity, so check that no other rule overrides it now.'
  },
  {
    rule: 'selector-pseudo-class-no-unknown',
    summary:
      'Use only pseudo-classes that exist. An unknown name is usually a typo, and the browser ignores the whole rule.',
    wrong: `.link:hovr {
  color: teal;
}
`,
    right: `.link:hover {
  color: teal;
}
`
  },
  {
    rule: 'selector-pseudo-element-colon-notation',
    summary:
      'Write pseudo-elements such as `::before` with two colons. One colon is for pseudo-classes such as `:hover`.',
    wrong: `.required:after {
  content: "*";
}
`,
    right: `.required::after {
  content: "*";
}
`
  },
  {
    rule: 'selector-pseudo-element-no-unknown',
    summary:
      'Use only pseudo-elements that exist. An unknown name is usually a typo, and the browser ignores the whole rule.',
    wrong: `.required::affter {
  content: "*";
}
`,
    right: `.required::after {
  content: "*";
}
`
  },
  {
    rule: 'selector-type-case',
    summary: 'Write HTML element names in selectors in lowercase.',
    wrong: `BUTTON {
  color: navy;
}
`,
    right: `button {
  color: navy;
}
`
  },
  {
    rule: 'selector-type-no-unknown',
    summary:
      'Select only elements that exist. An unknown name is usually a typo or a class without its dot.',
    wrong: `buton {
  color: navy;
}
`,
    right: `button {
  color: navy;
}
`,
    note: 'Custom elements, such as `user-card`, are not reported.'
  },
  {
    rule: 'shorthand-property-no-redundant-values',
    summary:
      'Leave out values in a shorthand that the browser fills in by itself, such as a left margin that is equal to the right one.',
    wrong: `.card {
  margin: 1rem 2rem 1rem 2rem;
}
`,
    right: `.card {
  margin: 1rem 2rem;
}
`
  },
  {
    rule: 'string-no-newline',
    summary:
      'Keep a string on one line. Write a line break inside it as `\\A `, because a real one makes the string invalid.',
    wrong: `.hint::after {
  white-space: pre;
  content: "First line
Second line";
}
`,
    right: `.hint::after {
  white-space: pre;
  content: "First line\\A Second line";
}
`
  },
  {
    rule: 'syntax-string-no-invalid',
    summary:
      'Use a valid type in the `syntax` of `@property`, such as `<length>` or `<color>`. Otherwise the browser ignores the whole `@property` rule.',
    wrong: `@property --card-gap {
  syntax: "<lenght>";
  inherits: false;
  initial-value: 16px;
}
`,
    right: `@property --card-gap {
  syntax: "<length>";
  inherits: false;
  initial-value: 16px;
}
`
  },
  {
    rule: 'value-keyword-case',
    summary: 'Write keywords in values in lowercase.',
    wrong: `.menu {
  display: Flex;
}
`,
    right: `.menu {
  display: flex;
}
`
  },
  {
    rule: 'value-no-vendor-prefix',
    summary:
      'Write values without a vendor prefix. Current browsers support the standard value.',
    wrong: `.header {
  position: -webkit-sticky;
  top: 0;
}
`,
    right: `.header {
  position: sticky;
  top: 0;
}
`
  }
];
