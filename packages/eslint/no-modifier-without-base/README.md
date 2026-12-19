# @lint-suite/eslint-no-modifier-without-base

`@lint-suite/eslint-no-modifier-without-base` is an ESLint rule for Angular HTML templates. It reports a BEM modifier class, such as `table__row--active`, on an element that lacks the base class `table__row`. Without the base class the element loses the base styles.

## Requirements

- ESLint `^10.17.0`
- TypeScript `>=6.0.3 <6.1.0`
- Angular compiler 22.3.4, installed with this plugin
- `@angular-eslint/template-parser` 22 for parsing Angular templates
- Node.js 24

The package is ESM-only.

## Installation

```sh
pnpm add -D @lint-suite/eslint-no-modifier-without-base eslint @angular-eslint/template-parser typescript
```

## Configuration

```js
// eslint.config.mjs
import * as templateParser from '@angular-eslint/template-parser';
import noModifierWithoutBase from '@lint-suite/eslint-no-modifier-without-base';

export default [
  {
    files: ['**/*.html'],
    languageOptions: { parser: templateParser },
    plugins: { 'no-modifier-without-base': noModifierWithoutBase },
    rules: {
      'no-modifier-without-base/no-modifier-without-base': 'error'
    }
  }
];
```

The plugin contains only the `no-modifier-without-base` rule. The plugin namespace in the configuration is consumer-defined. Without `@angular-eslint/template-parser` the rule throws an error.

## What a modifier is

A modifier is a block or element name followed by one or more `--` parts. The base is everything before the first `--`. Each part is made of letters and digits, with single hyphens between words.

| Class                                                                  | Base            |
| ---------------------------------------------------------------------- | --------------- |
| `table--big`                                                           | `table`         |
| `table__row--active`                                                   | `table__row`    |
| `table--big--wide`                                                     | `table`         |
| `my-table__row--is-open`                                               | `my-table__row` |
| `table`, `table__row`, `table-row`, `table_active`, `table--big__cell` | Not a modifier  |
| `--x`, `table--`, `bg-[--x]`, `bg-[var(--x)]`, `[--gap:1px]`           | Not a modifier  |

## Which classes are read

The base must be on the same element as the modifier.

| Source                                                                                    | Can be reported | Counts as base                  |
| ----------------------------------------------------------------------------------------- | --------------- | ------------------------------- |
| `class="a b"`, `[class.a]`, and literal names in `[class]="..."` or `class="a b-{{ c }}"` | Yes             | Yes                             |
| `routerLinkActive`, `animate.enter` and `animate.leave`, static or bound literals         | Yes             | Yes                             |
| Static `ngClass="a b"`, and literal names in `[ngClass]`, `[className]` or `[attr.class]` | No              | Yes                             |
| A word that is partly interpolated, such as `table--{{ size }}`                           | No              | Yes, when it can match the base |

Both branches of a ternary count, so `[class]="big ? 'table--big' : 'table'"` passes.

`[class]` is read through `? :`, `&&`, `||`, `??` and parentheses. A string built with `+`, a call or a pipe is not read.

A static class is reported at its own position, a binding at the binding. There is no autofix.

## Which elements are skipped

- An element whose `class`, `[class]`, `[attr.class]`, `[ngClass]`, `[className]` or `[classList]` value cannot be read fully, such as `[class]="classes()"` or `class="table--big {{ extra }}"`. The unread part may hold the base. `[class.a]="x"` can always be read, because only its name matters. An unreadable `[routerLinkActive]`, `[animate.enter]` or `[animate.leave]` does not skip the element.
- An element in an inline template whose class value holds a TypeScript placeholder, such as `class="${BLOCK} table--big"`.
- An element whose tag name contains a dash, such as `app-card` or `ng-container`. The child component's own host may add the base.
- `ng-template` and `ng-content`.

## Options

```js
{
  rules: {
    'no-modifier-without-base/no-modifier-without-base': [
      'error',
      { ignoreClassPatterns: ['^(js|qa|mat|cdk|mdc)-', '^btn--'] }
    ]
  }
}
```

- `ignoreClassPatterns` defaults to `['^(js|qa|mat|cdk|mdc)-']`. A modifier that matches any of the patterns is never reported. Each string is compiled with the Unicode regular-expression flag. A configured array replaces the default.

## Examples

All examples use the default options.

### Valid examples

```html
<tr class="table__row table__row--active"></tr>
```

```html
<tr class="table__row" [class.table__row--active]="active"></tr>
```

```html
<div class="table--big" [class]="classes()"></div>
```

The last element is skipped, because `classes()` may return `table`.

### Invalid examples

```html
<tr class="table__row--active"></tr>
```

`Class 'table__row--active' is a modifier, but its base class 'table__row' is missing on this element.`

```html
<tr [class.table__row--active]="active"></tr>
```

```html
<div class="table"><p class="table--big"></p></div>
```

`table--big` is reported, because `table` is on the parent element.

## Known limits

- A directive on a plain element can add the base through its `host` metadata, as in `<button appButton class="btn--primary">`. The rule cannot see that. Add the modifier to `ignoreClassPatterns`.
- Class names that use `--` for something other than a BEM modifier, such as an icon class `mdi--home`, are reported. Add them to `ignoreClassPatterns`.
- Single-underscore modifiers such as `table_active` are not read as modifiers.
- A partly interpolated modifier such as `btn--{{ size }}` is not reported.
- Modifiers written in `ngClass` or `className` are not reported. Use `[class]`.

## License

MIT
