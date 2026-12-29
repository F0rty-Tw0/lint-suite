# @lint-suite/eslint-spec-beside-module

An ESLint rule that looks for the spec file of a module. A source file with a class or a function needs a `<module>.spec.ts` or a `<module>.<part>.spec.ts` in its own folder.

## Compatibility

Requires ESLint `^10.17.0` and TypeScript `>=6.0.3 <6.1.0`. The package is built and tested with Node.js 24.

## Installation

```sh
pnpm add -D @lint-suite/eslint-spec-beside-module eslint@^10.17.0 typescript@~6.0.3 typescript-eslint@^8.69.0
```

## Configuration

The plugin does not configure a parser. This flat config parses TypeScript files:

```js
import plugin from '@lint-suite/eslint-spec-beside-module';
import tseslint from 'typescript-eslint';

export default [
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    plugins: { 'spec-beside-module': plugin },
    rules: { 'spec-beside-module/spec-beside-module': 'error' }
  }
];
```

## Options

| Option   | Type       | Default | Meaning                                 |
| -------- | ---------- | ------- | --------------------------------------- |
| `ignore` | `string[]` | `[]`    | Globs for files that need no spec there |

Use `ignore` for a file that an integration spec in another folder covers. The globs are matched against the path below the workspace root, with `/` on every system, so the working directory of ESLint changes nothing:

```js
export default {
  rules: {
    'spec-beside-module/spec-beside-module': ['error', { ignore: ['src/orders/order.ts', 'libs/legacy/**'] }]
  }
};
```

## What it checks

The rule checks a `.ts` file below a `src/` folder that contains a class or any function with a body. An arrow with an expression body and a nested callback count too. It reports the file once, on line 1.

A spec counts when it is in the same folder:

- `order.spec.ts` and `order.test.ts` are specs of `order.ts`.
- `order.pricing.spec.ts` is a spec of `order.ts`, as long as there is no `order.pricing.ts`. A spec belongs to the longest module name that exists.

These files are not checked:

- A file in a test folder: `test/`, `tests/`, `testing/`, `e2e/`, `*-e2e/`, `__tests__/`, `__mocks__/`, `fixtures/`, `stubs/` or `mocks/`. Only folders below the workspace root count.
- `<name>.<suffix>.ts` with the suffix `spec`, `test`, `e2e`, `e2e-spec`, `bench`, `suite`, `stories`, `story`, `stub`, `mock` or `d`.
- `<name>.<kind>.ts` with the kind `type`, `const`, `token`, `schema`, `routes`, `exception`, `provider`, `action`, `actions` or `config`.
- `index.ts`, `main.ts`, `main.server.ts`, `server.ts` and `test-setup.ts`.
- A code block inside another file, such as a Markdown file.

A spec without a module is not reported.

## Valid example

```text
src/orders/
  order.ts
  order.pricing.spec.ts
  order.service.ts
  order.service.spec.ts
```

## Invalid example

```text
src/orders/
  order.ts
  order.service.ts
  order.service.spec.ts
```

`order.service.spec.ts` belongs to `order.service.ts`, so `order.ts` has no spec. Add `order.spec.ts` beside it.

The rule has no autofix, because it cannot write the spec.

The named `specBesideModuleRule` export is for composed plugin registries.
