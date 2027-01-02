# @lint-suite/eslint-no-component-tag-query

An ESLint rule that reports a DOM query which finds another component by its tag.

```ts
const LANGUAGE_LIST = 'app-language-menu select';

this.page.querySelector<HTMLSelectElement>(LANGUAGE_LIST)?.focus();
```

This page depends on the tag and on the inside of a component that it does not own. Rename the selector, and the focus stops moving without an error.

## Compatibility

Requires ESLint `^10.17.0` and TypeScript `>=6.0.3 <6.1.0`. The package is built and tested with Node.js 24.

## Installation

```sh
pnpm add -D @lint-suite/eslint-no-component-tag-query eslint@^10.17.0 typescript@~6.0.3 typescript-eslint@^8.69.0
```

## Configuration

The plugin does not configure a parser. This flat config parses TypeScript files:

```js
import plugin from '@lint-suite/eslint-no-component-tag-query';
import tseslint from 'typescript-eslint';

export default [
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    plugins: { 'no-component-tag-query': plugin },
    rules: { 'no-component-tag-query/no-component-tag-query': 'error' }
  }
];
```

## Options

This rule has no options and needs no type information.

## What it reports

A call of `querySelector`, `querySelectorAll`, `closest` or `matches` whose selector names a custom element, which is a tag with a hyphen. `getElementsByTagName` is checked too; its argument is the tag itself. Calls with `?.` count.

- The argument is a string, a template without values, or a `const` of the same file that holds one. A `const` that names another `const` is followed. The names are resolved by scope, so a parameter that hides the constant is not mistaken for it.
- A tag inside `:has()`, `:not()`, `:is()` and `:where()` counts.
- A hyphen in a class, an id, an attribute or a pseudo-class is fine: `.verse-text__part`, `[data-x]`, `:focus-visible`.
- These names have a hyphen but are no custom elements, so they pass: `annotation-xml`, `color-profile`, `font-face`, `font-face-src`, `font-face-uri`, `font-face-format`, `font-face-name` and `missing-glyph`.

The report is on the argument, one for each tag. There is no autofix.

## What to do instead

- The component is in your own template: reach it with `viewChild()`.
- The component is a parent or a child: pass the value with an input, or the event with an output.
- The component is somewhere else: put a method on a service that both inject.

## What it does not check

- Test code: `*.spec.*`, `*.test.*`, `*.e2e.*`, `*.e2e-spec.*`, `*.stories.*`, `*.story.*`, `*.stub.*`, `*.mock.*`, `*.po.*` and `*.page-object.*`, also with a further suffix such as `menu.spec.util.ts`, and every file below `test/`, `tests/`, `testing/`, `e2e/`, `__tests__/` or `__mocks__/`.
- A selector that the rule cannot read: an imported constant, a `let`, a property such as `TAGS.menu`, a field of the class, a template with values, or strings that are joined.
- A selector that cannot be parsed.
- A tag in the argument of another pseudo-class, such as `:nth-child(2 of app-menu)` or `:host(app-menu)`.
- A component whose selector has no hyphen, is an attribute or is a class.
- Selectors in stylesheets and templates.

## Known limits

- The rule does not know the type of the object. Another object with a method named `matches` or `closest` is reported too, when its argument is a text such as `'app-menu'`.
- Every tag with a hyphen counts, so a web component from a library, such as `ion-icon`, is reported as well.

## Valid examples

```ts
const button = element.closest('button');
const part = page.querySelector('.verse-text__part');
```

```ts
const menu = viewChild(LanguageMenuComponent);
```

## Invalid examples

```ts
const LANGUAGE_LIST = 'app-language-menu select';

page.querySelector(LANGUAGE_LIST);
```

```ts
const menu = document.activeElement?.closest('app-language-menu');
```

```ts
const menus = document.getElementsByTagName('app-language-menu');
```

The named `noComponentTagQueryRule` export is for composed plugin registries.
