# @lint-suite/eslint-type-placement

An ESLint rule for TypeScript and Angular-style feature code that enforces predictable locations for exported types, constants, and internal type-only imports. It keeps shared exported types in `common/*.type.ts`, limits `*.type.ts` and `*.const.ts` exports, and ensures internal `import type` declarations target type-oriented modules or the public API of a slice.

## Install

Requires Node.js 24+, ESLint `^10.17.0`, and TypeScript `>=6.0.3 <6.1.0`.

```sh
pnpm add -D @lint-suite/eslint-type-placement eslint@^10.17.0 typescript@">=6.0.3 <6.1.0" typescript-eslint
```

The plugin does not configure a TypeScript parser. Use `typescript-eslint` for TypeScript files:

```js
// eslint.config.js
import typePlacement from '@lint-suite/eslint-type-placement';
import tseslint from 'typescript-eslint';

export default [
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    plugins: { typePlacement },
    rules: { 'typePlacement/type-placement': 'error' }
  }
];
```

## Options

`internalPatterns` defaults to `[]`. Each supplied string becomes a regular expression. A matching non-relative `import type` source is treated as internal and must be a `*.type.ts`, `*.schema.ts`, or `common` barrel.

```js
rules: {
  'typePlacement/type-placement': ['error', {
    internalPatterns: ['^@workspace/']
  }]
}
```

This non-default option makes `@workspace/*` type-only imports subject to the internal-source restriction. Without it, non-relative package and workspace-alias imports are allowed.

## Filename rules and exemptions

Filename is part of this rule's contract. Exported type aliases and interfaces belong in `common/*.type.ts` or `test/common/*.type.ts`. A `*.type.ts` file may hold only types: a `const`, `let`, `function`, `class` or `enum` at the top level is reported, exported or not, and so is a value after `export default`. Declarations with `declare` emit no code and pass. A `*.const.ts` file may export only `const` variable declarations.

Relative `import type` sources are internal. Their companion module must have a final filename segment ending in `.type.ts` or `.schema.ts`, unless the source is a `common` barrel such as `../common` or `./common/index.ts`. The same requirement applies to non-relative imports that match `internalPatterns`.

A relative `import type` from the public API of a slice, `<slice>/api/index.ts`, is accepted too, in any file. Write it as `../../users/api`, `../../users/api/index` or `../../users/api/index.ts`. A slice is a folder directly below `src/` or `src/app/` that holds a layer folder, with another slice beside it: see [What a slice is](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-cross-slice-import#what-a-slice-is). These imports stay reported:

- an `api/` folder in any other place, such as `../../users/data-access/api`, in the only slice of an app, or in a slice below `src/lib/`
- another path into the API folder, such as `../../users/api/find-user` or `../../users/api/index.js`
- `../../users/api` when a script file such as `users/api.ts` stands beside the folder, because the import means that file
- an alias that matches `internalPatterns`, such as `@workspace/users/api`

The rule looks for slice folders on the disk only when it would report the import otherwise, and remembers them for 10 seconds.

The rule does not inspect files ending in `.spec.ts`, `.stub.ts`, `.schema.ts`, or `.d.ts`, or files below a `/fixtures/` path. The exemption applies to the entire file. Folder names count from the workspace root, so a checkout below a folder named `common` or `fixtures` changes nothing. Without a workspace root, they count from the outermost folder with a `package.json` or `project.json` in ESLint's working directory. The nearest workspace root counts, so a fixture that holds a workspace of its own, such as one with an `nx.json`, is checked like any other workspace.

In `state.type.ts` files (with any prefix, such as `user.state.type.ts`), only runtime values are reported. Their types may stay beside the state, and their type-only imports are not checked.

## Examples

Each snippet below is checked by this rule alone, not by an entire ESLint configuration. Every example states its filename; import examples also state the required companion filename. The `internalPatterns` option is called out where it is non-default.

### Valid examples

#### 1. Exported type in a common type file

```ts
// Filename: src/orders/common/order.type.ts
export type Order = { readonly id: string };
```

#### 2. Exported interface in a test common type file

```ts
// Filename: src/orders/test/common/order.type.ts
export interface Order {
  readonly id: string;
}
```

#### 3. Const-only export in a const file

```ts
// Filename: src/orders/order.const.ts
export const PAGE_SIZE = 20;
```

#### 4. Relative type import from a type file

```ts
// Filename: src/orders/order.ts
// Companion file: src/orders/common/order.type.ts
import type { Order } from './common/order.type.ts';
```

#### 5. Relative type import from a common barrel

```ts
// Filename: src/orders/order.ts
// Companion barrel: src/orders/common/index.ts
import type { Order } from './common/index.ts';
```

#### 6. External alias import with default options

```ts
// Filename: src/orders/order.ts
import type { Signal } from '@angular/core';
```

This remains valid because `internalPatterns` defaults to `[]`.

#### 7. State type beside the state

```ts
// Filename: src/users/+state/user.state.type.ts
export type UserState = { readonly name: string };
```

#### 8. Relative type import from the API of a slice

```ts
// Filename: src/orders/feature/orders.ts
// Companion files: src/users/api/index.ts, src/users/data-access/users.ts
import type { User } from '../../users/api';
```

`orders` and `users` are slices: each holds a layer folder, `feature/` and `data-access/`.

### Invalid examples

#### 1. Exported type outside a common type file

```ts
// Filename: src/orders/order.ts
export interface Order {}
```

Move the type to `src/orders/common/order.type.ts`.

#### 2. Type file outside a common directory

```ts
// Filename: src/orders/order.type.ts
export type Order = { readonly id: string };
```

The `.type.ts` suffix alone is insufficient; the file must be under `common`.

#### 3. Runtime value in a type file

```ts
// Filename: src/orders/common/order.type.ts
const STATUSES = ['open', 'paid'] as const;
export type Status = (typeof STATUSES)[number];
```

`*.type.ts` files, including `state.type.ts`, may hold only types. Move `STATUSES` to a `*.const.ts` file.

#### 4. Function export in a const file

```ts
// Filename: src/orders/order.const.ts
export function createOrder() {}
```

`*.const.ts` files may export only `const` variable declarations.

#### 5. Relative type import from a regular module

```ts
// Filename: src/orders/order.service.ts
// Companion file: src/orders/order.ts
import type { Order } from './order.ts';
```

The companion must instead be a `.type.ts`, `.schema.ts`, or `common` barrel module, or the `api/index.ts` of a slice.

#### 6. Internal alias type import from a regular module

```ts
// Filename: src/orders/order.ts
// Non-default rule option: { internalPatterns: ['^@workspace/'] }
// Companion module: @workspace/orders
import type { Order } from '@workspace/orders';
```

Because the non-default option marks this alias as internal, its companion must be a type file, schema file, or `common` barrel.

The named `typePlacementRule` export is for composed plugin registries.
