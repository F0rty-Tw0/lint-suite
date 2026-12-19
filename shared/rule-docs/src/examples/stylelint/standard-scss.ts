import type { RuleExample } from '../../common/rule-docs.type.ts';

export const STYLELINT_STANDARD_SCSS_EXAMPLES: RuleExample[] = [
  {
    rule: 'scss/at-else-closing-brace-newline-after',
    summary:
      'Keep the next `@else` on the same line as the `}` of an `@else if` block. After the last block of the chain, start a new line.',
    wrong: `@mixin badge($size) {
  @if $size == small {
    padding: 2px;
  } @else if $size == medium {
    padding: 4px;
  }
  @else {
    padding: 8px;
  }
}
`,
    right: `@mixin badge($size) {
  @if $size == small {
    padding: 2px;
  } @else if $size == medium {
    padding: 4px;
  } @else {
    padding: 8px;
  }
}
`
  },
  {
    rule: 'scss/at-else-closing-brace-space-after',
    summary:
      'Put one space between the `}` of an `@else if` block and the next `@else`.',
    wrong: `@mixin badge($size) {
  @if $size == small {
    padding: 2px;
  } @else if $size == medium {
    padding: 4px;
  }@else {
    padding: 8px;
  }
}
`,
    right: `@mixin badge($size) {
  @if $size == small {
    padding: 2px;
  } @else if $size == medium {
    padding: 4px;
  } @else {
    padding: 8px;
  }
}
`
  },
  {
    rule: 'scss/at-else-empty-line-before',
    summary:
      'Do not put an empty line before `@else`. It belongs to the `@if` above it.',
    wrong: `@mixin badge($size) {
  @if $size == small {
    padding: 2px;
  }

  @else {
    padding: 4px;
  }
}
`,
    right: `@mixin badge($size) {
  @if $size == small {
    padding: 2px;
  } @else {
    padding: 4px;
  }
}
`
  },
  {
    rule: 'scss/at-else-if-parentheses-space-before',
    summary: 'Put one space between `@else if` and an opening parenthesis.',
    wrong: `@mixin panel($size, $is-open) {
  @if $size == small {
    padding: 4px;
  } @else if($size == medium or $size == large) and $is-open {
    padding: 8px;
  }
}
`,
    right: `@mixin panel($size, $is-open) {
  @if $size == small {
    padding: 4px;
  } @else if ($size == medium or $size == large) and $is-open {
    padding: 8px;
  }
}
`,
    note: 'Parentheses around the whole condition are not needed, and `scss/at-rule-conditional-no-parentheses` reports them.'
  },
  {
    rule: 'scss/at-function-parentheses-space-before',
    summary:
      'Do not put a space between the name of a function and its parentheses.',
    wrong: `@function grid-gap ($count) {
  @return $count * 8px;
}
`,
    right: `@function grid-gap($count) {
  @return $count * 8px;
}
`
  },
  {
    rule: 'scss/at-function-pattern',
    summary:
      'Write the names of Sass functions in kebab-case: lowercase words joined with hyphens.',
    wrong: `@function gridGap($count) {
  @return $count * 8px;
}

.grid {
  gap: gridGap(2);
}
`,
    right: `@function grid-gap($count) {
  @return $count * 8px;
}

.grid {
  gap: grid-gap(2);
}
`
  },
  {
    rule: 'scss/at-if-closing-brace-newline-after',
    summary:
      'Keep `@else` on the same line as the `}` of the `@if` block. If no `@else` follows, start a new line after the `}`.',
    wrong: `@mixin badge($size) {
  @if $size == small {
    padding: 2px;
  }
  @else {
    padding: 4px;
  }
}
`,
    right: `@mixin badge($size) {
  @if $size == small {
    padding: 2px;
  } @else {
    padding: 4px;
  }
}
`
  },
  {
    rule: 'scss/at-if-closing-brace-space-after',
    summary:
      'Put one space between the `}` of an `@if` block and the `@else` that follows.',
    wrong: `@mixin badge($size) {
  @if $size == small {
    padding: 2px;
  }@else {
    padding: 4px;
  }
}
`,
    right: `@mixin badge($size) {
  @if $size == small {
    padding: 2px;
  } @else {
    padding: 4px;
  }
}
`
  },
  {
    rule: 'scss/at-mixin-argumentless-call-parentheses',
    summary:
      'Leave out the empty parentheses when you include a mixin without arguments.',
    wrong: `@mixin card-shadow {
  box-shadow: 0 2px 4px gray;
}

.card {
  @include card-shadow();
}
`,
    right: `@mixin card-shadow {
  box-shadow: 0 2px 4px gray;
}

.card {
  @include card-shadow;
}
`
  },
  {
    rule: 'scss/at-mixin-parentheses-space-before',
    summary:
      'Do not put a space between the name of a mixin and its parentheses.',
    wrong: `@mixin card-padding ($size) {
  padding: $size;
}
`,
    right: `@mixin card-padding($size) {
  padding: $size;
}
`
  },
  {
    rule: 'scss/at-mixin-pattern',
    summary:
      'Write the names of mixins in kebab-case: lowercase words joined with hyphens.',
    wrong: `@mixin cardShadow {
  box-shadow: 0 2px 4px gray;
}

.card {
  @include cardShadow;
}
`,
    right: `@mixin card-shadow {
  box-shadow: 0 2px 4px gray;
}

.card {
  @include card-shadow;
}
`
  },
  {
    rule: 'scss/at-rule-conditional-no-parentheses',
    summary:
      'Leave out the parentheses around the whole condition of `@if`, `@else if` and `@while`. Sass does not need them.',
    wrong: `@mixin columns($count) {
  @if ($count > 1) {
    display: grid;
  }
}
`,
    right: `@mixin columns($count) {
  @if $count > 1 {
    display: grid;
  }
}
`
  },
  {
    rule: 'scss/dollar-variable-colon-space-after',
    summary: 'Put one space after the colon of a Sass variable.',
    wrong: `$card-gap:8px;

.card {
  gap: $card-gap;
}
`,
    right: `$card-gap: 8px;

.card {
  gap: $card-gap;
}
`,
    note: 'A value that spans several lines may start on the line after the colon.'
  },
  {
    rule: 'scss/dollar-variable-colon-space-before',
    summary: 'Do not put a space before the colon of a Sass variable.',
    wrong: `$card-gap : 8px;

.card {
  gap: $card-gap;
}
`,
    right: `$card-gap: 8px;

.card {
  gap: $card-gap;
}
`
  },
  {
    rule: 'scss/dollar-variable-empty-line-before',
    summary:
      'Put an empty line before a Sass variable, so that a group of variables stands apart. Do not put one between two variables or before a variable that comes first in a block.',
    wrong: `@use 'sass:math';
$page-width: 960px;
$column-width: math.div($page-width, 3);
`,
    right: `@use 'sass:math';

$page-width: 960px;
$column-width: math.div($page-width, 3);
`,
    note: 'A variable directly after a comment can have an empty line before it or not.'
  },
  {
    rule: 'scss/dollar-variable-pattern',
    summary:
      'Write the names of Sass variables in kebab-case: lowercase words joined with hyphens.',
    wrong: `$cardGap: 8px;

.card {
  gap: $cardGap;
}
`,
    right: `$card-gap: 8px;

.card {
  gap: $card-gap;
}
`
  },
  {
    rule: 'scss/double-slash-comment-empty-line-before',
    summary:
      'Put an empty line before a `//` comment, so that it is clear which code it belongs to.',
    wrong: `.menu {
  position: absolute;
  // Keeps the menu above the page header
  z-index: 10;
}
`,
    right: `.menu {
  position: absolute;

  // Keeps the menu above the page header
  z-index: 10;
}
`,
    note: 'No empty line is needed between two comments or for a comment at the end of a line of code. A comment that comes first in a block must not have one.'
  },
  {
    rule: 'scss/double-slash-comment-whitespace-inside',
    summary: 'Put a space after the slashes of a `//` comment.',
    wrong: `//Space between two cards
$card-gap: 8px;
`,
    right: `// Space between two cards
$card-gap: 8px;
`
  },
  {
    rule: 'scss/percent-placeholder-pattern',
    summary:
      'Write the names of placeholders in kebab-case: lowercase words joined with hyphens.',
    wrong: `%boxPadding {
  padding: 8px;
}

.card {
  @extend %boxPadding;
}
`,
    right: `%box-padding {
  padding: 8px;
}

.card {
  @extend %box-padding;
}
`
  },
  {
    rule: 'color-no-invalid-hex',
    summary:
      'Write hex colors with 3, 4, 6 or 8 digits from `0` to `9` and `a` to `f`. Browsers ignore a declaration with any other hex color.',
    wrong: `.card {
  color: #1a2b3;
}
`,
    right: `.card {
  color: #1a2b3c;
}
`,
    note: 'In a `.scss` file Sass also stops at some of these colors with an error. In a `.css` file the browser ignores the color without an error.'
  },
  {
    rule: 'function-linear-gradient-no-nonstandard-direction',
    summary:
      'Write the direction of a gradient as `to` and a side, or as an angle with a unit. Browsers ignore the old form without `to`.',
    wrong: `.banner {
  background: linear-gradient(top, white, gray);
}
`,
    right: `.banner {
  background: linear-gradient(to bottom, white, gray);
}
`,
    note: 'In the old form, `top` was the side where the gradient starts. With `to bottom` you name the side where it ends.'
  },
  {
    rule: 'unit-no-unknown',
    summary:
      'Use only units that exist in CSS. An unknown unit is usually a typo, and browsers ignore the whole declaration.',
    wrong: `.card {
  padding: 16xp;
}
`,
    right: `.card {
  padding: 16px;
}
`
  },
  {
    rule: 'scss/at-extend-no-missing-placeholder',
    summary:
      'Extend a placeholder such as `%button`, not a class or an element. Extending a class also copies every other selector that contains it, which can add a lot of CSS you did not expect.',
    wrong: `.button {
  padding: 8px;
}

.button-primary {
  @extend .button;

  color: blue;
}
`,
    right: `%button {
  padding: 8px;
}

.button {
  @extend %button;
}

.button-primary {
  @extend %button;

  color: blue;
}
`
  },
  {
    rule: 'scss/at-if-no-null',
    summary:
      'Do not compare with `null` in `@if`. Write `@if $color` instead of `$color != null`, and `@if not $color` instead of `$color == null`.',
    wrong: `@mixin card($color: null) {
  @if $color != null {
    color: $color;
  }
}
`,
    right: `@mixin card($color: null) {
  @if $color {
    color: $color;
  }
}
`,
    note: 'After this change `false` gives the same result as `null`. Every other value, also `0` and an empty string, counts as true.'
  },
  {
    rule: 'scss/at-rule-no-unknown',
    summary:
      'Use only at-rules that CSS or Sass knows. Sass does not stop at a typo: it copies the unknown at-rule into the CSS, where browsers ignore it.',
    wrong: `@mixin card-shadow {
  box-shadow: 0 2px 4px gray;
}

.card {
  @inculde card-shadow;
}
`,
    right: `@mixin card-shadow {
  box-shadow: 0 2px 4px gray;
}

.card {
  @include card-shadow;
}
`
  },
  {
    rule: 'scss/comment-no-empty',
    summary: 'Delete comments without text, or write the text.',
    wrong: `// Space between two cards
//
$card-gap: 8px;
`,
    right: `// Space between two cards
$card-gap: 8px;
`
  },
  {
    rule: 'scss/declaration-nested-properties-no-divided-groups',
    summary: 'Put all nested properties with the same prefix into one group.',
    wrong: `.title {
  font: {
    family: serif;
  }
  font: {
    size: 24px;
  }
}
`,
    right: `.title {
  font: {
    family: serif;
    size: 24px;
  }
}
`
  },
  {
    rule: 'scss/dollar-variable-no-missing-interpolation',
    summary:
      'Write `#{$name}` when you use a Sass variable in a custom property or in a name, such as the name in `@keyframes`. Sass does not replace a plain `$name` there, so the text `$name` ends up in the CSS.',
    wrong: `$brand-color: green;

:root {
  --brand-color: $brand-color;
}
`,
    right: `$brand-color: green;

:root {
  --brand-color: #{$brand-color};
}
`,
    note: 'The rule also reports a variable with quoted text in properties such as `animation-name`. There Sass fills in the value but keeps the quotes, and `#{$name}` removes them.'
  },
  {
    rule: 'scss/function-quote-no-quoted-strings-inside',
    summary:
      'Do not call `quote()` on text that already has quotes. The call changes nothing.',
    wrong: `$heading-font: quote('Open Sans');

.title {
  font-family: $heading-font, sans-serif;
}
`,
    right: `$heading-font: 'Open Sans';

.title {
  font-family: $heading-font, sans-serif;
}
`
  },
  {
    rule: 'scss/function-unquote-no-unquoted-strings-inside',
    summary:
      'Do not call `unquote()` on text that has no quotes. The call changes nothing.',
    wrong: `$title-align: unquote(center);

.title {
  text-align: $title-align;
}
`,
    right: `$title-align: center;

.title {
  text-align: $title-align;
}
`
  },
  {
    rule: 'scss/load-no-partial-leading-underscore',
    summary:
      'Leave out the underscore at the start of the file name when you load a Sass file. Sass finds `_theme.scss` when you write `theme`.',
    wrong: `@use '_theme';

.card {
  color: theme.$text-color;
}
`,
    right: `@use 'theme';

.card {
  color: theme.$text-color;
}
`,
    note: 'The file itself keeps its name `_theme.scss`.'
  },
  {
    rule: 'scss/load-partial-extension',
    summary:
      'Leave out `.scss` when you load a Sass file. Sass finds the file without it.',
    wrong: `@use 'theme.scss';

.card {
  color: theme.$text-color;
}
`,
    right: `@use 'theme';

.card {
  color: theme.$text-color;
}
`
  },
  {
    rule: 'scss/no-duplicate-mixins',
    summary:
      'Give each mixin in a file its own name. With two mixins of the same name, the second one replaces the first without an error.',
    wrong: `@mixin card {
  padding: 8px;
}

@mixin card {
  padding: 16px;
}
`,
    right: `@mixin card {
  padding: 8px;
}

@mixin card-wide {
  padding: 16px;
}
`
  },
  {
    rule: 'scss/no-global-function-names',
    summary:
      'Load the Sass module and call its function, such as `map.get()` instead of `map-get()`. The global functions are deprecated and will be removed in Dart Sass 3.',
    wrong: `$sizes: (
  small: 4px,
  large: 8px
);

.card {
  padding: map-get($sizes, large);
}
`,
    right: `@use 'sass:map';

$sizes: (
  small: 4px,
  large: 8px
);

.card {
  padding: map.get($sizes, large);
}
`
  },
  {
    rule: 'scss/operator-no-newline-after',
    summary: 'Do not break the line after an operator such as `+` or `*`.',
    wrong: `$menu-width: 200px;
$menu-gap: 16px;

.page {
  margin-left: $menu-width +
    $menu-gap;
}
`,
    right: `$menu-width: 200px;
$menu-gap: 16px;

.page {
  margin-left: $menu-width + $menu-gap;
}
`,
    note: 'Because of `scss/operator-no-newline-before`, the line cannot break on the other side of the operator either. Store parts of a long calculation in variables.'
  },
  {
    rule: 'scss/operator-no-newline-before',
    summary: 'Do not break the line before an operator such as `+` or `*`.',
    wrong: `$menu-width: 200px;
$menu-gap: 16px;

.page {
  margin-left: $menu-width
    + $menu-gap;
}
`,
    right: `$menu-width: 200px;
$menu-gap: 16px;

.page {
  margin-left: $menu-width + $menu-gap;
}
`,
    note: 'Because of `scss/operator-no-newline-after`, the line cannot break on the other side of the operator either. Store parts of a long calculation in variables.'
  },
  {
    rule: 'scss/operator-no-unspaced',
    summary: 'Put one space before and after an operator such as `+` or `*`.',
    wrong: `$menu-width: 200px;
$menu-gap: 16px;

.page {
  margin-left: $menu-width+$menu-gap;
}
`,
    right: `$menu-width: 200px;
$menu-gap: 16px;

.page {
  margin-left: $menu-width + $menu-gap;
}
`
  }
];
