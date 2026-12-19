# @lint-suite/stylelint-bem-pattern

`@lint-suite/stylelint-bem-pattern` is a Stylelint rule for the CSS and SCSS of components. It takes the BEM block name from the file name and reports selectors and custom properties that do not belong to that block.

## Requirements

- Stylelint 18

The package is ESM-only. It is a Stylelint plugin and does not require ESLint.

## Installation

```sh
pnpm add -D @lint-suite/stylelint-bem-pattern stylelint postcss-scss
```

`postcss-scss` is only needed for SCSS files.

## Configuration

```js
// stylelint.config.mjs
import bemPattern from '@lint-suite/stylelint-bem-pattern';

export default {
  customSyntax: 'postcss-scss',
  plugins: [bemPattern],
  rules: {
    'lint-suite/bem-pattern': true
  }
};
```

## Which files are checked

The first matching row decides.

| File                                                                | Checked? |
| ------------------------------------------------------------------- | -------- |
| Code passed as a string without a file name                         | No       |
| Matches `exclude`                                                   | No       |
| Matches `include`                                                   | Yes      |
| `*.component.scss` or `*.component.css`                             | Yes      |
| Name is exactly `main` or `index`, such as `index.scss`             | No       |
| A `.ts` file whose inline styles are linted through a custom syntax | Yes      |
| A `.ts` or `.html` file with the same name is in the same folder    | Yes      |
| Anything else, such as a global `styles.scss` or `_button.scss`     | No       |

The name is the file name without its last extension and without a leading `_`, so `_table.scss` and `table.scss` both pair with `table.ts` or `table.html`.

Stylelint needs a custom syntax to read the inline `styles` of an Angular component in a `.ts` file. The `lint-suite/stylelint` preset of [lint-suite](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/lint-suite/README.md#inline-component-styles) brings one.

## Block name

The block is the file name up to its first dot, without a leading `_`: `table.component.scss` and `_table.scss` both give `table`. For `index.*` files the block is the folder name.

All components in one `.ts` file share one block name. `table.spec.ts` also gives `table`, so list spec files in `exclude` if their test components use other classes.

If the result is not made of hyphen-separated words, as in `foo_bar.component.scss`, the rule reports the file name and checks nothing else in that file.

## Rule behavior

A class belongs to the block `table` when it is the block, an element or a modifier of it: `.table`, `.table__row`, `.table--big`, `.table_active`, `.table__row--active`. At most two modifiers are allowed.

The rule resolves SCSS nesting and splits each selector at spaces, `>`, `+` and `~`. Every part is checked on its own:

- Element names, ids and `*` are reported.
- Classes must belong to the block or match `ignoreClassPatterns`.
- `:host`, `:host-context`, `:root` and parts made only of pseudo-classes or pseudo-elements pass.
- Attributes without a class, such as `[disabled]`, are reported.

The rule does not read arguments of pseudo-classes such as `:not(.card)`, anything after `::ng-deep`, `/deep/` or `>>>`, or selectors inside `@keyframes`. A rule whose selectors are all `from`, `to` or percentages is skipped anywhere, so `@include keyframes(spin) { from {} to {} }` passes. It skips parts that are only known after compilation: interpolation, placeholders such as `%base`, and `&__row` directly inside a `@mixin`.

Every custom property declared in a checked file must start with `--<block>-` or match `ignoreCustomProperties`. Using a property through `var()` is never checked, and neither are `@property` rules or names with interpolation.

The rule has no autofix.

## Options

```js
{
  rules: {
    'lint-suite/bem-pattern': [
      true,
      {
        prefixes: ['sng'],
        include: ['**/styles/components/*.scss'],
        exclude: ['**/theme.scss'],
        ignoreClassPatterns: ['^(is|has|js|qa)-', '^mat-'],
        ignoreCustomProperties: ['^--(mdc|sys)', '^--mat-']
      }
    ]
  }
}
```

| Option                   | Default                   | Meaning                                                                                                                                                    |
| ------------------------ | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `prefixes`               | `[]`                      | Prefixes allowed before the block name, without a trailing hyphen. `sng` allows `.sng-table` and `--sng-table-gap`; `.table` and `--table-gap` still pass. |
| `include`                | `[]`                      | Globs of extra files to check.                                                                                                                             |
| `exclude`                | `[]`                      | Globs of files that are never checked. Wins over `include`.                                                                                                |
| `ignoreClassPatterns`    | `['^(is\|has\|js\|qa)-']` | Regular expressions for allowed class names, tested without the dot.                                                                                       |
| `ignoreCustomProperties` | `['^--(mdc\|sys)']`       | Regular expressions for allowed custom properties, tested with the leading `--`.                                                                           |

A configured array replaces the default of that option. The other options keep their defaults.

Globs match the file path relative to the directory Stylelint is started from (`process.cwd()`), with forward slashes. They support `**`, `*`, `?` and `{a,b}`, and may start with `./`. Regular expressions are compiled with the Unicode flag.

## Examples

All examples are in `table.component.scss` and use default options unless stated otherwise.

### Valid examples

```scss
.table {
  color: red;
}
.table__row--active {
  color: red;
}
.table.is-open {
  color: red;
}
.table:not(.card) {
  color: red;
}
:host .table__row {
  color: red;
}
.table ::ng-deep .mat-icon {
  color: red;
}
```

```scss
.table {
  --table-gap: 1px;

  &__row {
    color: var(--other);
  }
}
```

With `prefixes: ['sng']`:

```scss
.sng-table__row {
  --sng-table-gap: 1px;
}
```

### Invalid examples

| Code                               | Problem                                                                    |
| ---------------------------------- | -------------------------------------------------------------------------- |
| `.card { color: red; }`            | `Unexpected selector ".card" in block "table"`                             |
| `:host .card { color: red; }`      | `Unexpected selector ".card" in block "table"`                             |
| `.table tr { color: red; }`        | `Unexpected selector "tr" in block "table"`                                |
| `.table { &-row { color: red; } }` | `Unexpected selector ".table-row" in block "table"`                        |
| `.table { --gap: 1px; }`           | `Unexpected custom property "--gap", expected it to start with "--table-"` |

In a file named `foo_bar.component.scss`, the rule reports `Unexpected file name "foo_bar" for a BEM block`.

## Known limits

- A selector written after `@at-root` is not checked: `.table { @at-root .card { color: red; } }` passes.
- A file such as `theme.scss` beside an unrelated `theme.ts` counts as a component stylesheet. Add it to `exclude`.

## License

MIT
