# @lint-suite/eslint-no-spread-expression

This ESLint rule for TypeScript requires each JavaScript or TypeScript spread argument to be a named value or member access, not an inline expression. Use it to make arrays, object merges, and variadic calls show where their spread data came from.

## Compatibility

Requires ESLint `^10.17.0` and TypeScript `>=6.0.3 <6.1.0`. The package is built and tested with Node.js 24.

## Installation

```sh
pnpm add -D @lint-suite/eslint-no-spread-expression eslint@^10.17.0 typescript@~6.0.3 typescript-eslint@^8.69.0
```

## Configuration

The plugin does not configure a parser. This flat config parses the TypeScript examples below:

```js
import plugin from '@lint-suite/eslint-no-spread-expression';
import tseslint from 'typescript-eslint';

export default [
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    plugins: { 'no-spread-expression': plugin },
    rules: { 'no-spread-expression/no-spread-expression': 'error' }
  }
];
```

## Options

This rule has no options.

## Examples

Each snippet is checked by `no-spread-expression` alone with its default configuration.

### Valid examples

#### 1. Spread a named call argument list

```ts
send(...args);
```

An identifier is allowed.

#### 2. Spread a member into a call

```ts
send(...request.args);
```

A member expression is allowed.

#### 3. Spread a member into an array

```ts
const items = [...response.items];
```

The array spread argument is a member expression.

#### 4. Spread a member into an object

```ts
const options = { ...defaults.options };
```

The object spread argument is a member expression.

#### 5. Name a computed spread value first

```ts
const selectedItems = getSelectedItems();
const items = [...selectedItems];
```

The call result is named before it is spread.

### Invalid examples

#### 1. Spread a call result into a call

<!-- prettier-ignore -->
```ts
send(...getArgs());
```

The call expression must be assigned to a constant first.

#### 2. Spread a call result into an array

<!-- prettier-ignore -->
```ts
const items = [...getItems()];
```

The inline call is reported in any spread position.

#### 3. Spread an object literal

<!-- prettier-ignore -->
```ts
const options = { ...{ enabled: true } };
```

The object expression is not an identifier or member expression.

#### 4. Spread a conditional expression

<!-- prettier-ignore -->
```ts
const items = [...(enabled ? primary : fallback)];
```

Name the selected collection before spreading it.

#### 5. Spread a logical expression

<!-- prettier-ignore -->
```ts
const options = { ...(overrides ?? defaults) };
```

The fallback expression must be assigned to a named value first.

The rule allows only an identifier or member expression as a spread argument and reports every other expression. It provides a suggestion to assign the expression to `const spread` before spreading it. There is no suggestion when the name `spread` is in use, which includes an earlier suggestion in the same block, or when the constant would change what the code does: inside an arrow function without a block, a default value, a destructuring pattern, a class field, the test of a loop, an `else if`, or a branch or loop body without braces, in a constant that is not the first of its declaration, and when the spread can be skipped and holds code that can throw or change something, such as a call, a member read, a list spread, `in` or `instanceof`, as in `ready ? [...load()] : []`. There is also no suggestion when a comment such as `// @ts-expect-error` or `// eslint-disable-next-line` applies to the line of the statement or of the code that would move.
