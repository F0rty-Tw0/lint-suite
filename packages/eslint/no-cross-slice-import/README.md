# @lint-suite/eslint-no-cross-slice-import

An ESLint rule for apps that are split into slices. It reports a file in one slice that imports from another slice, so that each slice can change on its own.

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

This rule has no options and needs no type information. It reads the folders, and in a library the imports of the other slice, from the disk and remembers them for 10 seconds.

## What a slice is

A slice is a folder directly below `src/`, `src/app/` or `src/lib/` that holds at least one layer folder: `feature`, `domain-logic`, `data-access` or `ui`. The rule starts to check when two slices stand next to each other.

```text
src/
  orders/          slice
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

| Import from                       | into a slice | into `shell/` | into any other folder |
| --------------------------------- | ------------ | ------------- | --------------------- |
| a slice                           | reported     | reported      | fine                  |
| `shell/`                          | fine         | fine          | fine                  |
| any other folder, or a file there | fine         | fine          | fine                  |

### Slices of a library

Below `src/lib/`, one slice may import another: a library often has a slice that builds on a smaller one. The rule reports only two slices that import each other, and it reports the imports of both.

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
- Path aliases and package names. Only relative imports are resolved.
- An import such as `../books` when a file `books.ts` stands next to the folder `books/`: the import means the file.

## Why not `eslint-plugin-boundaries`

`eslint-plugin-boundaries` can forbid imports between folders that match a pattern. A pattern such as `src/*` also matches folders that are no slice, so you list the slices or the exceptions yourself. This rule looks at the disk: a folder with a layer folder is a slice, and nothing is checked while there is only one. It also knows `shell/`, and its message names both slices.

## Valid examples

```ts
// src/orders/feature/orders.routes.ts
import { formatDate } from '../../formats/date';
import { findOrders } from '../domain-logic/find-orders';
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

Move the shared code to a folder that is no slice, or let `shell/` pass `findUser` in.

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
