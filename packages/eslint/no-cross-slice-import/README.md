# @lint-suite/eslint-no-cross-slice-import

An ESLint rule for apps that are split into slices. A slice shows the others a small public API in `<slice>/api/index.ts`. The rule reports an import that goes past it, slices that import each other in a circle, and an API that holds more than names of its own slice. So each slice can change on its own.

## Compatibility

Requires ESLint `^10.17.0` and TypeScript `>=6.0.3 <6.1.0`. The package is built and tested with Node.js 24.

## Installation

```sh
pnpm add -D @lint-suite/eslint-no-cross-slice-import eslint@^10.17.0 typescript@~6.0.3 typescript-eslint@^8.69.0
```

## Configuration

The plugin does not configure a parser. This flat config parses the TypeScript examples below:

```js
import plugin from '@lint-suite/eslint-no-cross-slice-import';
import tseslint from 'typescript-eslint';

export default [
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    plugins: { 'no-cross-slice-import': plugin },
    rules: { 'no-cross-slice-import/no-cross-slice-import': 'error' }
  }
];
```

## Options

This rule has no options and needs no type information. It reads the folders, the imports of the other slices and the files behind an API from the disk, and remembers the folders and imports for 10 seconds. What a file exports is also kept in `node_modules/.cache/lint-suite`.

## What a slice is

A slice is a folder directly below `src/`, `src/app/` or `src/lib/` that holds at least one layer folder: `feature`, `domain-logic`, `data-access` or `ui`. The rule starts to check when two slices stand next to each other.

```text
src/
  orders/          slice
    api/
      index.ts     what the other slices may import
    data-access/
    feature/
  users/           slice
    ui/
  formats/         no slice: it holds no layer folder
  configs/
  shell/           connects the slices
  main.ts
```

These folders are never slices, even when they hold a layer folder: `app`, `common`, `config`, `configs`, `core`, `e2e`, `shared`, `shell`, `test`, `testing`, `tests`, `utils` and the four layer folders themselves.

| Import from                       | the API of a slice       | the rest of a slice | `shell/` | any other folder |
| --------------------------------- | ------------------------ | ------------------- | -------- | ---------------- |
| a slice                           | fine, unless in a circle | reported            | reported | fine             |
| `shell/`                          | fine                     | fine                | fine     | fine             |
| any other folder, or a file there | fine                     | fine                | fine     | fine             |

### The API of a slice

The API is the file `index.ts` in the folder `api/` directly in a slice. Another slice imports it in one of three ways: `../../users/api`, `../../users/api/index` or `../../users/api/index.ts`. Every other path into the slice is reported, also:

- `../../users/api/index.js`. A project with the module setting `NodeNext` that writes `.js` has to write `.ts` here, with `allowImportingTsExtensions` or `rewriteRelativeImportExtensions`.
- `../../users/api`, while a script file such as `api.ts` stands in `users/`: the import means that file.
- `../../users` and `../../users/index.ts`, the barrel of the slice.

`shell/` is no slice, so it has no API.

### Circles

A slice may import the API of another one only while that one does not need it back, directly or through other slices. The rule reports each import on the circle and shows the shortest one:

```text
These slices import each other: orders -> users -> orders. Move what they share to a folder that is no slice.
```

Type imports count, and so do imports that go past an API. Imports in test code do not count. To find the way back, the rule reads the files of the other slices with the fast scanner of TypeScript, which has limits:

- It misses `export * as x from` and `import defer`.
- A single quote mark in a regular expression or in JSX text, such as `/'/` or `<p>It's</p>`, hides the imports after it on the same line. So does a double quote mark in a regular expression. A single backtick can hide the lines below it too.
- It counts calls of `require('…')` and `define([…])`.

### What the folder `api/` may contain

`api/` holds only `index.ts`. Every other file that ESLint lints there is reported once, test code too. ESLint does not see other files, such as `api/notes.md`.

`api/index.ts` only passes on names, one by one:

| Statement                                                                                                               | Result   |
| ----------------------------------------------------------------------------------------------------------------------- | -------- |
| `export { a } from '…'`, `export { a as b } from '…'`, `export type { A } from '…'`                                     | fine     |
| `import { a } from '…'` with `export { a }`                                                                             | fine     |
| `export {}`                                                                                                             | fine     |
| `export * from '…'`, `export * as users from '…'`, `import * as users from '…'`                                         | reported |
| an `import` with a name that is not exported again, or without a name                                                   | reported |
| everything else: declarations, `export default …`, `import x = require('…')`, expressions, directives, `declare module` | reported |

Each name has to be declared in the slice itself. The rule follows it through other barrels to the file that declares it, and reports a name from `shared/`, `shell/`, another slice, another package of the workspace, or an installed package.

A folder `api/` deeper in a slice, such as `users/data-access/api/`, in a folder that is no slice, in the only slice of an app, or below `src/lib/` is a folder like any other.

### Slices of a library

Below `src/lib/`, nothing about the API applies, and one slice may import another: a library often has a slice that builds on a smaller one. The rule reports only two slices that import each other, and it reports the imports of both.

```text
src/lib/
  deck/       imports swipe/                     fine
  swipe/
  language/   imports texts/                     reported
  texts/      imports language/                  reported
```

To fix it, move what both need to a folder that is no slice, such as `src/lib/common/`, or to the slice that imports nothing. A longer circle, such as `a` to `b` to `c` to `a`, is not found. Imports in test code do not count.

The rule checks `import`, `import type`, `export … from`, `import('…')`, the type `import('…').Name` and `import name = require('…')`.

## What it does not check

- Test files of a slice: `*.spec.*`, `*.test.*`, `*.e2e.*`, `*.e2e-spec.*`, `*.stories.*`, `*.story.*`, `*.stub.*` and `*.mock.*`, also with a further suffix such as `orders.spec.util.ts`, and every file below `test/`, `tests/`, `testing/`, `e2e/`, `__tests__/` or `__mocks__/`.
- Calls of `require('…')`.
- Path aliases and package names in an import of another slice. Only relative imports are resolved there. In `api/index.ts`, aliases are followed to find where a name comes from, and one that does not resolve is reported like a package.
- A name of an installed package that `api/index.ts` takes through a file of its own slice. The name is not found, so it is not reported.
- The names in a namespace that `api/index.ts` takes through a file of its own slice. When that file has `export * as ns from './parts'` and the API passes on `ns`, only the file `parts` is checked, not where its members come from.
- A type and a value with one name. When a file of the slice imports the type `Theme` from `shared/`, declares a `const Theme` and exports both with `export { Theme }`, the rule follows the import and reports the name. Write `export const Theme` instead.
- An import such as `../books` when a file `books.ts` stands next to the folder `books/`: the import means the file.

## Why not `eslint-plugin-boundaries`

`eslint-plugin-boundaries` can forbid imports between folders that match a pattern. A pattern such as `src/*` also matches folders that are no slice, so you list the slices or the exceptions yourself. This rule looks at the disk: a folder with a layer folder is a slice, and nothing is checked while there is only one. It also knows `shell/` and the API of a slice, and its message names both slices.

## Valid examples

```ts
// src/orders/feature/orders.routes.ts
import { formatDate } from '../../formats/date';
import { isProUser } from '../../users/api';
import { findOrders } from '../domain-logic/find-orders';
```

```ts
// src/users/api/index.ts
export type { User } from '../common/user.type';

export { isProUser } from '../domain-logic/is-pro-user';
```

```ts
// src/shell/server.ts
import { ordersRoutes } from '../orders';
import { usersRoutes } from '../users';
```

## Invalid examples

```ts
// src/orders/feature/orders.routes.ts
import { findUser } from '../../users/data-access/users.db';
```

Export `findUser` from `src/users/api/index.ts` and import it from `../../users/api`, or move it to a folder that is no slice.

```ts
// src/users/api/index.ts
export * from '../domain-logic/is-pro-user';
export { formatDate } from '../../shared/format-date';
export const USER_LIMIT = 10;
```

Name what the API exports, let the other slices import `formatDate` from `shared/`, and declare `USER_LIMIT` in `src/users/common/`.

```ts
// src/orders/feature/orders.routes.ts
import { server } from '../../shell/server';
```

A slice does not know the app around it. Let `shell/` pass in what the slice needs.

```ts
// src/lib/texts/data-access/texts.loader.ts, while src/lib/language/ imports from src/lib/texts/
import { isSupportedLanguage } from '../../language/utils/is-supported-language.util';
```

Move `isSupportedLanguage` to `src/lib/common/` or `src/lib/utils/`.

The named `noCrossSliceImportRule` export is for composed plugin registries.
