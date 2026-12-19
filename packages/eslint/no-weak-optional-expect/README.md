# @lint-suite/eslint-no-weak-optional-expect

An ESLint rule for Vitest tests. It reports `expect(a?.b)` when the matcher also passes if `a` is missing. Such a test stays green when the value it should check does not exist.

## Compatibility

Requires ESLint `^10.17.0` and TypeScript `>=6.0.3 <6.1.0`. The package is built and tested with Node.js 24.

## Installation

```sh
pnpm add -D @lint-suite/eslint-no-weak-optional-expect eslint@^10.17.0 typescript@~6.0.3 typescript-eslint@^8.69.0
```

## Configuration

The plugin does not configure a parser. This flat config parses the TypeScript examples below:

```js
import plugin from '@lint-suite/eslint-no-weak-optional-expect';
import tseslint from 'typescript-eslint';

export default [
  {
    files: ['**/*.spec.ts', '**/*.test.ts'],
    languageOptions: { parser: tseslint.parser },
    plugins: { 'no-weak-optional-expect': plugin },
    rules: { 'no-weak-optional-expect/no-weak-optional-expect': 'error' }
  }
];
```

## Options

This rule has no options and needs no type information.

## What it reports

The rule looks at `expect(x)` and `expect.soft(x)` when `x` is an optional chain, also inside `await`, a type assertion, `satisfies` or `!`. The matcher then decides:

| Matcher                                                                                                                         | Plain    | After `.not` |
| ------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------ |
| `toBeUndefined`, `toBeFalsy`, `toBeNullable`                                                                                    | reported | fine         |
| `toBe`, `toEqual`, `toStrictEqual` with `undefined`                                                                             | reported | fine         |
| `toBe`, `toEqual`, `toStrictEqual` with anything else                                                                           | fine     | reported     |
| `toBeNull`, `toBeDefined`, `toBeTruthy`, `toMatchObject`, `toBeInstanceOf`, `toBeCloseTo`, `toBeNaN`, `toBeTypeOf`, `toBeOneOf` | fine     | reported     |
| `toBeTypeOf('undefined')`, `toBeOneOf` with `undefined` in its array                                                            | fine     | fine         |
| every other matcher, such as `toContain`, `toMatch`, `toHaveLength`, `toBeGreaterThan`                                          | fine     | fine         |

## How to fix a report

Check the value with `assert` from `vitest`, then drop the `?.`:

```ts
assert(result, 'saveOrder() returned nothing');
expect(result.error).toBeUndefined();
```

`assert` fails the test when the value is missing, and it narrows the type. Give it a message: without one, Vitest shows an empty error. The rule keeps reporting `expect(result?.error)` after the `assert` until the `?.` is gone.

When the value comes from a call, store it first. TypeScript does not narrow the result of a call:

```ts
const found = find('a');

assert(found, 'a is missing');
expect(found.error).toBeUndefined();
```

There is no autofix, because the added `assert` can turn a passing test red.

An earlier `expect(result).toBeDefined()` does not silence the rule, because it does not narrow the type. Replace it with `assert(result, 'reason')`.

## Known limits

These are not reported:

- `toBeOneOf([undefined])`, `toBeTypeOf('undefined')`, `toSatisfy()` and the snapshot matchers, although they can pass on a missing value.
- `toBe(x)` where the variable `x` is `undefined` when the test runs.
- `.resolves`, `.rejects` and `expect.poll()`.
- An `expect` that was imported under another name.
- An optional call outside `expect()`, such as `button?.click()`.
- A `!` after `expect()` or `.not`.

These are reported although they fail on a missing value: `.not.toBeOneOf()` with a `Set` that holds `undefined`, and `.not.toBeTypeOf()` with `undefined` in backticks.

## Examples

Each snippet below is checked by this rule alone, not by an entire ESLint configuration.

### Valid examples

#### 1. Assert first, then read the property

```ts
assert(result, 'saveOrder() returned nothing');
expect(result.error).toBeUndefined();
```

#### 2. A matcher that fails on a missing value

```ts
expect(result?.error).toBe('timeout');
```

#### 3. A negated matcher that fails on a missing value

```ts
expect(result?.error).not.toBeUndefined();
```

#### 4. A matcher that needs a real value

```ts
expect(result?.names).toContain('Ada');
```

#### 5. An explicit check for a missing value

```ts
expect(result?.error).toBeTypeOf('undefined');
```

### Invalid examples

#### 1. Expect no error on a missing result

```ts
expect(result?.error).toBeUndefined();
```

This also passes when `result` is missing.

#### 2. Compare with `not`

```ts
expect(result?.id).not.toBe(old);
```

A missing `id` is also not `old`.

#### 3. Check for a falsy value

```ts
expect(result?.isOpen).toBeFalsy();
```

`undefined` is falsy too.

#### 4. Read from a call

```ts
expect(find('a')?.error).toBeUndefined();
```

Store the result of the call in a constant, then `assert` that constant.

#### 5. Several optional links

```ts
expect(order?.customer?.email).not.toBeNull();
```

One `assert(order?.customer, 'reason')` is enough for both links.

The named `noWeakOptionalExpectRule` export is for composed plugin registries.
