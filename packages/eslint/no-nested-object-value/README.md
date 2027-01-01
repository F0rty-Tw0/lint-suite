# @lint-suite/eslint-no-nested-object-value

An ESLint rule for JavaScript and TypeScript object literals that requires complex property values to be named before use. It reports non-empty nested objects, arrays containing object literals, conditional expressions, and chained calls, helping configuration and data objects keep their top-level values readable.

## Compatibility

Requires ESLint `^10.17.0` and TypeScript `>=6.0.3 <6.1.0`. The package is built and tested with Node.js 24.

## Installation

```sh
pnpm add -D @lint-suite/eslint-no-nested-object-value eslint@^10.17.0 typescript@~6.0.3 typescript-eslint@^8.69.0
```

## Configuration

The plugin does not configure a parser. This flat config parses the TypeScript examples below:

```js
import plugin from '@lint-suite/eslint-no-nested-object-value';
import tseslint from 'typescript-eslint';

export default [
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    plugins: { 'no-nested-object-value': plugin },
    rules: { 'no-nested-object-value/no-nested-object-value': 'error' }
  }
];
```

## Options

`configFiles` defaults to:

```js
['**/*.config.{ts,mts,cts,js,mjs,cjs}', '**/eslint.config.*', '**/*.schema.ts'];
```

Files matching one of these globs are exempt. Replace the list to use different filename exemptions:

```js
rules: {
  'no-nested-object-value/no-nested-object-value': ['error', { configFiles: ['**/generated/**'] }]
}
```

## Scope and exemptions

Object literals used as decorator arguments are exempt. So are files matching `configFiles`, including the default `*.config.*` (TypeScript and JavaScript), `eslint.config.*`, and `*.schema.ts` patterns. Empty objects and arrays, arrays without object-literal elements, member access, and a single non-chained call are also exempt.

The message and the hoisting suggestion name the constant after the property key. In these cases the message prints `<name>` instead, and there is no suggestion:

- The key is a string or is computed.
- The key is a reserved word, such as `default`.
- The name is already in use: a declaration that the property can see has it, or the file reads a global with that name. In `store.setState({ user: { ...user, id } })`, a new `user` would read itself.
- An earlier report in the same block already used the name. In `[{ meta: { a } }, { meta: { b } }]`, only the first message says `const meta`. All cases of a `switch` count as one block.

The message names the constant, but there is no suggestion, when the constant would change what the code does: inside an arrow function without a block, a default value, a destructuring pattern, a class field, the test of a loop, an `else if`, or a branch or loop body without braces, in a constant that is not the first of its declaration, and when the value can be skipped and holds code that can throw or change something, such as a call, a member read, a list spread, `in` or `instanceof`, as in `ready && send({ body: load().text() })`. There is also no suggestion when a comment such as `// @ts-expect-error` or `// eslint-disable-next-line` applies to the line of the statement or of the code that would move.

## Examples

Each snippet below is checked by this rule alone, not by an entire ESLint configuration. Examples that depend on a filename or non-default option state that requirement explicitly.

### Valid examples

#### 1. Named nested object value

```ts
const data = { id: 1 };
const value = { data };
```

#### 2. Empty nested object

```ts
const value = { data: {} };
```

#### 3. Array of identifiers

```ts
const first = 1;
const second = 2;
const value = { items: [first, second] };
```

#### 4. Single call value

```ts
const value = { data: api.load() };
```

#### 5. Default config-file exemption

```ts
// Filename: eslint.config.ts
const config = { rules: { semi: 'error' } };
```

This is valid because the default `configFiles` option exempts `eslint.config.*`.

#### 6. Decorator argument exemption

```ts
@Component({ providers: [{ provide: Service, useClass: ServiceImpl }] })
class Feature {}
```

### Invalid examples

#### 1. Non-empty nested object

```ts
const value = { data: { id: 1 } };
```

Name the object before assigning it to `data`.

#### 2. Array containing an object literal

```ts
const value = { items: [{ id: 1 }] };
```

Name the array before assigning it to `items`.

#### 3. Conditional property value

```ts
const value = { status: ready ? 'ready' : 'waiting' };
```

Name the conditional result before assigning it to `status`.

#### 4. Chained call property value

```ts
const value = { data: api.load().parse() };
```

Name the chained-call result before assigning it to `data`.

#### 5. Nested object with a computed key

```ts
const value = { [key]: { id: 1 } };
```

This is reported, but has no hoisting suggestion because the key is computed.

#### 6. Nested object with a string key

```ts
const value = { 'complex-key': { id: 1 } };
```

This is reported, but has no hoisting suggestion because the key is not an identifier.

The named `noNestedObjectValueRule` export is for composed plugin registries.
