# JSON

<!-- Generated file. Edit the examples in shared/rule-docs/src/examples, then run: node --conditions=development shared/rule-docs/src/build-rule-docs.ts -->

This preset checks `.json` files.

- [From @eslint/json `recommended`](#from-eslintjson-recommended)

## From @eslint/json `recommended`

### `json/no-duplicate-keys`

Use each key only once in an object. `JSON.parse` keeps the last value and drops the others without an error.

**Error**

**Wrong**

```json
{
  "scripts": {
    "test": "vitest",
    "build": "tsc",
    "test": "vitest run"
  }
}
```

**Right**

```json
{
  "scripts": {
    "build": "tsc",
    "test": "vitest run"
  }
}
```

[Rule documentation](https://github.com/eslint/json/blob/main/docs/rules/no-duplicate-keys.md)

### `json/no-empty-keys`

Give every key a name. An empty key is usually a typo.

**Error**

**Wrong**

```json
{
  "name": "shop",
  "": "1.0.0"
}
```

**Right**

```json
{
  "name": "shop",
  "version": "1.0.0"
}
```

[Rule documentation](https://github.com/eslint/json/blob/main/docs/rules/no-empty-keys.md)

### `json/no-unnormalized-keys`

Write accented letters in keys as one character. Text can also store `é` as `e` plus a separate accent, and a lookup with the normal key then finds nothing.

**Error**

**Wrong**

```json
{
  "café": "Coffee shop"
}
```

**Right**

```json
{
  "café": "Coffee shop"
}
```

Both keys look the same. Wrong has `e` and the accent `U+0301`, Right has the single character `é` (`U+00E9`). Typing the key again fixes it.

[Rule documentation](https://github.com/eslint/json/blob/main/docs/rules/no-unnormalized-keys.md)

### `json/no-unsafe-values`

Do not use values that change when the file is read, such as numbers too large or too small for JavaScript, or half of an emoji. Write long numbers as text.

**Error**

**Wrong**

```json
{
  "orderId": 9007199254740993
}
```

**Right**

```json
{
  "orderId": "9007199254740993"
}
```

`JSON.parse` reads the number in Wrong as `9007199254740992`.

[Rule documentation](https://github.com/eslint/json/blob/main/docs/rules/no-unsafe-values.md)
