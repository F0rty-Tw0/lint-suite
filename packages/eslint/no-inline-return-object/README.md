# @lint-suite/eslint-no-inline-return-object

An ESLint rule for JavaScript and TypeScript that requires directly returned object literals to be named first. It makes returned values easier to inspect and reuse by reporting object literals in `return` statements and expression-bodied arrow functions.

## Compatibility

Requires ESLint `^10.17.0` and TypeScript `>=6.0.3 <6.1.0`. The package is built and tested with Node.js 24.

## Installation

```sh
pnpm add -D @lint-suite/eslint-no-inline-return-object eslint@^10.17.0 typescript@~6.0.3 typescript-eslint@^8.69.0
```

## Configuration

The plugin does not configure a parser. This flat config parses the TypeScript examples below:

```js
import plugin from '@lint-suite/eslint-no-inline-return-object';
import tseslint from 'typescript-eslint';

export default [
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    plugins: { 'no-inline-return-object': plugin },
    rules: { 'no-inline-return-object/no-inline-return-object': 'error' }
  }
];
```

## Options

This rule has no options.

## Scope and exemptions

The rule reports only an `ObjectExpression` returned directly by a `return` statement or by an expression-bodied arrow function. It does not report named results, primitive values, array expressions, object literals that are merely assigned, or object literals nested inside another returned expression.

## Fixes

`eslint --fix` introduces a constant with the declared return type of the function. Its name is the name of the type, starting with a lowercase letter:

```ts
type Status = { ok: boolean };

const create = (): Status => ({ ok: true });

// becomes
const create = (): Status => {
  const status: Status = { ok: true };

  return status;
};
```

The constant is called `result` when the name of the type is already in use or is a reserved word, or when the file neither declares nor imports the type, such as `Partial<Status>` or `{ ok: boolean }`.

When the `return` has no block of its own, as in `if (ok) return { ok };` or a `switch` case, the fix adds the braces.

For an `async` function that returns `Promise<T>`, the constant gets the type `T`.

The fix does not indent the lines of a multi-line object again, and it can put an opening brace on its own line. Run your formatter, such as Prettier, after it.

Other cases are not fixed automatically:

- You get an editor suggestion instead when the function declares no return type, is a generator, or declares a type that contains `typeof` or means something else inside the function. The suggested constant then has no type.
- You also get a suggestion when other statements follow the `return` in its block.
- You also get a suggestion when a comment such as `// @ts-expect-error` or `// eslint-disable-line` applies to the return type or to the first or last line of the returned object, because the fix would separate them.
- There is only a report when the name of the type and `result` are both already in use, or when a comment next to the object would be lost.

## Examples

Each snippet below is checked by this rule alone, not by an entire ESLint configuration.

### Valid examples

#### 1. Return a named result

```ts
function create() {
  const result = { ok: true };

  return result;
}
```

#### 2. Arrow returns a named result

```ts
const create = () => {
  const result = { ok: true };

  return result;
};
```

#### 3. Primitive return value

```ts
function status(): number {
  return 200;
}
```

#### 4. Array expression return value

```ts
const ids = () => [1, 2, 3];
```

#### 5. Assigned object that is not returned

```ts
const result = { ok: true };
void result;
```

### Invalid examples

#### 1. Object literal in a function return

```ts
function create() {
  return { ok: true };
}
```

Name the object before returning it.

#### 2. Empty object literal in a return

```ts
function create() {
  return {};
}
```

Name the empty object before returning it.

#### 3. Object literal in an arrow block return

```ts
const create = () => {
  return { ok: true };
};
```

Name the object before returning it.

#### 4. Object literal arrow expression body

```ts
const create = () => ({ ok: true });
```

Use a block body with a named result and an explicit `return`.

#### 5. Nested arrow expression body

```ts
class Factory {
  create() {
    return () => ({ ok: true });
  }
}
```

The expression-bodied inner arrow returns an object literal directly.

The named `noInlineReturnObjectRule` export is for composed plugin registries.
