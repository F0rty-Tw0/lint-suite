# @lint-suite/eslint-no-commented-out-code

An ESLint rule that reports a comment that holds code, in TypeScript files and in Angular templates. Version control keeps old code, and a comment should say something to the reader.

## Compatibility

Requires ESLint `^10.17.0` and TypeScript `>=6.0.3 <6.1.0`. The package is built and tested with Node.js 24.

## Installation

```sh
pnpm add -D @lint-suite/eslint-no-commented-out-code eslint@^10.17.0 typescript@~6.0.3 typescript-eslint@^8.69.0
```

## Configuration

The plugin does not configure a parser. This flat config parses TypeScript files:

```js
import plugin from '@lint-suite/eslint-no-commented-out-code';
import tseslint from 'typescript-eslint';

export default [
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    plugins: { 'no-commented-out-code': plugin },
    rules: { 'no-commented-out-code/no-commented-out-code': 'error' }
  }
];
```

For Angular templates, use the template parser of `angular-eslint`:

```js
import plugin from '@lint-suite/eslint-no-commented-out-code';
import { templateParser } from 'angular-eslint';

export default [
  {
    files: ['**/*.html'],
    languageOptions: { parser: templateParser },
    plugins: { 'no-commented-out-code': plugin },
    rules: { 'no-commented-out-code/no-commented-out-code': 'error' }
  }
];
```

## Options

This rule has no options and needs no type information.

## What it reports in TypeScript

`//` comments on neighbouring lines are read as one text. An empty line ends a text, unless a bracket is still open there. The text is code when it ends in `;`, `{` or `}`, TypeScript parses it without an error, and it holds a statement that does something:

- A declaration, an import, an `if`, a loop, a `return`, a `throw`, a `break`.
- A call, an assignment, `count++`, `delete order.name`, `new Order()`.
- A class member with a value, a body or a decorator, such as `private readonly id = 1;`.
- `await save()`, also without the `;`.

These pass:

- Words, also when they end in `;`, and words that look like code: `Note: save();`, `{ id: 1 }`, `order;`.
- JSDoc comments, with the examples in them, and license headers that start with `/*!`.
- `/// <reference …>`, lint, TypeScript, Prettier and coverage directives, and `#region`.
- Links.
- Examples that start with `e.g.` or `i.e.`, or with a title such as `Usage` on a line of its own.
- A formula: a name, `=` and arithmetic with names and numbers, such as `total = price * quantity;`.

## What it reports in Angular templates

An HTML comment is code when it starts with a tag or with `@if`, `@for`, `@switch` or `@defer`, ends with a tag or `}`, and closes every tag it opens. A comment that only names a tag passes, such as `<!-- The <main> of the page -->`, `<!-- <header> -->` or `<!-- <br> -->`. Words between tags without attributes pass too: `<!-- <order-list /> is replaced by <order-table /> -->`.

## Known limits

These are not reported:

- A call without `await` and without a semicolon, such as `// save(order)`. In real code this is mostly a label above a function or an example.
- A comment behind code on the same line. It often shows an equal call: `merge(a, b); // a.merge(b);`.
- Code and words on neighbouring lines. An empty line between them helps.
- A part that does not parse alone, such as a property of an object, `} else {`, a `case` or a class member without a value.
- A comment with only an opening tag or only a closing tag.

There is no autofix, because the comment can hold the only note about unfinished work.

## Examples

Each snippet below is checked by this rule alone, not by an entire ESLint configuration.

### Valid examples

#### 1. Say why in words

```ts
// The server rounds the price, so this only adds.
const total = price + fee;
```

#### 2. Show an example in JSDoc

```ts
/**
 * @example
 * saveOrder('Ada');
 */
const saveOrder = (name: string): string => name;
```

#### 3. Name a tag in a template comment

```html
<!-- The <main> of the page -->
<main>Orders</main>
```

### Invalid examples

#### 1. An old statement

```ts
// const total = price * count;
const total = price + fee;
```

#### 2. An old block

```ts
// if (isNew) {
//   saveOrder(order);
// }
closeOrder(order);
```

#### 3. Old markup

```html
<h1>Orders</h1>
<!-- <app-order-filter /> -->
```

The named `noCommentedOutCodeRule` export is for composed plugin registries.
