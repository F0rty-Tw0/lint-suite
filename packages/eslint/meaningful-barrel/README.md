# @lint-suite/eslint-meaningful-barrel

An ESLint rule for `index.ts` barrels. It reports a barrel that hides nothing, so that each barrel left in a repository is a real boundary. A barrel hides something only when it gathers two or more files and names what it exports.

## Compatibility

Requires ESLint `^10.17.0` and TypeScript `>=6.0.3 <6.1.0`. The package is built and tested with Node.js 24.

## Installation

```sh
pnpm add -D @lint-suite/eslint-meaningful-barrel eslint@^10.17.0 typescript@~6.0.3 typescript-eslint@^8.69.0
```

## Configuration

The plugin does not configure a parser. This flat config parses the TypeScript examples below:

```js
import plugin from '@lint-suite/eslint-meaningful-barrel';
import tseslint from 'typescript-eslint';

export default [
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    plugins: { 'meaningful-barrel': plugin },
    rules: { 'meaningful-barrel/meaningful-barrel': 'error' }
  }
];
```

## Options

This rule has no options and needs no type information. It looks for project files and slice folders on the disk and remembers them for 10 seconds.

## What a barrel is

A barrel is an index file (`index.ts`, `.tsx`, `.mts`, `.cts`, `.js`, `.jsx`, `.mjs` or `.cjs`) that only re-exports. These forms are re-exports:

- `export { a } from './a'` and `export type { A } from './a'`
- `export * from './a'`, `export type * from './a'` and `export * as a from './a'`
- `import { a } from './a'` with `export { a }` in the same file. The report goes on the import.

An index file with anything else is a normal module, and the rule ignores it: a declaration, a call, a directive such as `'use client'`, an `export default` statement, an import only for its side effects, or an import that the file does not export. `index.d.ts` is ignored too.

## What a root barrel is

A root barrel is the public entry of a project or package, so it is always allowed. One of these is enough:

- Its folder holds `package.json`, `project.json` or `ng-package.json`. When its folder is named `src`, the folder above counts too.
- The nearest `package.json` names it, or the file it is built to, in `exports`, `main`, `module`, `types` or `typings`. For example, `./dist/cart/index.js` stands for `src/cart/index.ts`. Only a TypeScript source is found that way, so name a JavaScript one as it is written. A folder, as in `"main": "./lib"`, names no barrel. A wildcard export such as `"./*": "./dist/*.js"` makes every file below `src/` public, so it allows every TypeScript barrel there.
- A `compilerOptions.paths` alias names it, in a `tsconfig.base.json` or `tsconfig.json` in its folder or any folder above. Only a target that ends in an index file name counts, with or without the extension: `./src/*/index.ts` and `./src/orders/index` do, but `./src/*` and `./src/orders` name no barrel. `extends` is not followed, and `${configDir}` is not filled in.

A `package.json` that is not valid JSON counts for neither of the first two, and a tsconfig with a syntax error names no barrel.

## What a slice API is

`<slice>/api/index.ts` is the public entry of a slice, so it is always allowed too. A slice is a folder directly below `src/` or `src/app/` that holds `feature/`, `domain-logic/`, `data-access/` or `ui/`, with another slice beside it: see [What a slice is](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-cross-slice-import#what-a-slice-is). These files are no slice API, and the rule checks them like any other barrel:

- an index file with another extension, such as `users/api/index.js`
- an `index.ts` deeper in the slice, such as `users/data-access/api/index.ts` or `users/api/models/index.ts`
- an `api/index.ts` in a folder that is no slice, in the only slice of an app, or in a slice below `src/lib/`

`@lint-suite/eslint-no-cross-slice-import` checks what a slice API exports, and reports `export *` there.

## What it reports

Two re-exports with the same text after `from` count as one file. Package names count like relative paths.

| The barrel re-exports from                                                          | Root barrel or slice API | Any other barrel                     |
| ----------------------------------------------------------------------------------- | ------------------------ | ------------------------------------ |
| one file, in any form                                                               | fine                     | reported once                        |
| two or more files, all by name                                                      | fine                     | fine                                 |
| two or more files, some with `export *`, `export * as` or an exported `import * as` | fine                     | reported on each of these statements |

Barrels in test folders follow the same table. So do route files that a framework finds by name, such as `pages/index.tsx`: turn the rule off for that folder.

## Valid examples

```ts
// src/orders/index.ts
export { findOrders } from './domain-logic/find-orders';
export { ordersRoutes } from './feature/orders.routes';
```

```ts
// libs/orders/src/index.ts, with libs/orders/project.json
export * from './lib/orders';
```

## Invalid examples

```ts
// src/orders/feature/index.ts
export { ordersRoutes } from './orders.routes';
```

Import `./feature/orders.routes` directly and delete the barrel.

```ts
// src/orders/index.ts
export * from './domain-logic/find-orders';
export * from './feature/orders.routes';
```

Name the exports that other folders need, as in the first valid example. When every export is needed, import the files directly and delete the barrel.

The rule has no autofix, because the fix changes the files that import the barrel.

The named `meaningfulBarrelRule` export is for composed plugin registries.
