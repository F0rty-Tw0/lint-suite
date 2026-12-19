# @lint-suite/eslint-bem-class-pattern

`@lint-suite/eslint-bem-class-pattern` is an ESLint rule for Angular HTML templates. It reports a class name that looks like BEM but does not match `block__element--modifier`, such as `table__row__cell`. A name has at most one element and one modifier.

## Requirements

- ESLint `^10.17.0`
- TypeScript `>=6.0.3 <6.1.0`
- Angular compiler 22.3.4, installed with this plugin
- `@angular-eslint/template-parser` 22 for parsing Angular templates
- Node.js 24

The package is ESM-only.

## Installation

```sh
pnpm add -D @lint-suite/eslint-bem-class-pattern eslint @angular-eslint/template-parser typescript
```

## Configuration

```js
// eslint.config.mjs
import * as templateParser from '@angular-eslint/template-parser';
import bemClassPattern from '@lint-suite/eslint-bem-class-pattern';

export default [
  {
    files: ['**/*.html'],
    languageOptions: { parser: templateParser },
    plugins: { 'bem-class-pattern': bemClassPattern },
    rules: {
      'bem-class-pattern/bem-class-pattern': 'error'
    }
  }
];
```

The plugin contains only the `bem-class-pattern` rule. The plugin namespace in the configuration is consumer-defined. Without `@angular-eslint/template-parser` the rule throws an error.

## Which names are checked

A name is checked when it consists only of ASCII letters, digits, `-` and `_`, and contains `_` or `--`. The block, the element and the modifier are made of letters and digits, with single hyphens between words. A `_-` prefix before the block is allowed.

| Class                                                                                                                      | Result                               |
| -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| `table__row`, `table--big`, `table__row--is-open`, `_-table__row`, `u-table__row`, `mdi--home`                             | Passes                               |
| `table`, `mb-sm`, `-mt-2`, `table-`, `tableRow`                                                                            | Not checked: no `_` and no `--`      |
| `md:flex`, `w-1/2`, `grid-cols-[1fr_auto]`, `bg-[--x]`, `md:a__b__c`                                                       | Not checked: other characters        |
| `table__row__cell`                                                                                                         | Reported: two elements               |
| `table--big--wide`                                                                                                         | Reported: two modifiers              |
| `table--big__cell`                                                                                                         | Reported: element after the modifier |
| `table_active`, `tableRow_`, `_table`, `table__`, `table--`, `--big`, `__row`, `table___row`, `table---big`, `table__-row` | Reported                             |

Only the shape is checked. Any block name is fine, and the base class of a modifier does not have to be on the element. `@lint-suite/eslint-no-modifier-without-base` checks that. A name such as `table--big--wide` without `table` on the element gets a report from both rules.

## Which classes are read

| Source                                                                                         | Read |
| ---------------------------------------------------------------------------------------------- | ---- |
| `class="a b"`, `[class.a]`                                                                     | Yes  |
| Literal names in `[class]="..."`, including both ternary branches, array items and object keys | Yes  |
| Whole words outside `{{ }}` in `class="a {{ b }}"`                                             | Yes  |
| `routerLinkActive`, `animate.enter` and `animate.leave`, static or bound literals              | Yes  |
| A word that is partly interpolated, such as `a__b__{{ c }}`, and literals inside `{{ }}`       | No   |
| `ngClass`, `[ngClass]`, `[className]`, `[attr.class]`, `[classList]`                           | No   |

A static class is reported at its own position, a binding at the binding. There is no autofix.

## Which elements are skipped

- An element in an inline template whose class value holds a TypeScript placeholder, such as `class="${BLOCK} table--big"`.
- `ng-template` and `ng-content`.

Child components such as `app-card` are checked. When a value cannot be read fully, such as `class="a__b__c" [class]="classes()"`, the names that can be read are still checked.

## Options

```js
{
  rules: {
    'bem-class-pattern/bem-class-pattern': [
      'error',
      { ignoreClassPatterns: ['^(js|qa|mat|cdk|mdc)-', '^swiper_'] }
    ]
  }
}
```

- `ignoreClassPatterns` defaults to `['^(js|qa|mat|cdk|mdc)-']`. A class that matches any of the patterns is never reported. Each string is compiled with the Unicode regular-expression flag. A configured array replaces the default.

## Examples

All examples use the default options.

### Valid examples

```html
<tr class="table__row table__row--active"></tr>
```

```html
<div class="mb-sm md:flex"></div>
```

### Invalid examples

```html
<td class="table__row__cell"></td>
```

`Class 'table__row__cell' does not match the BEM pattern 'block__element--modifier'.`

```html
<tr [class.table_active]="active"></tr>
```

```html
<app-card class="table--big--wide"></app-card>
```

## Known limits

- Class names of other libraries that use underscores, such as `swiper_button`, are reported. Add them to `ignoreClassPatterns`.
- Classes written in `ngClass` or `className` are not read. Use `[class]`.
- In `[class]`, names behind `&&`, `||` or `??` and names inside parentheses, such as `[class]="active && 'a__b__c'"`, are not read.
- `@lint-suite/stylelint-bem-pattern` used without the `lint-suite` preset also accepts `table_active` and two modifiers. This rule follows the preset, where `selector-class-pattern` rejects both.

## License

MIT
