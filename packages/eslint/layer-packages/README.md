# @lint-suite/eslint-layer-packages

An ESLint rule that says which layer folder, or which file, may import a name of an npm package. `Router` belongs in `feature/` and `domain-logic/`, so a component in `ui/` that imports it is reported.

A rule for imports between folders cannot see this, because an npm package is in no layer.

## Compatibility

Requires ESLint `^10.17.0` and TypeScript `>=6.0.3 <6.1.0`. The package is built and tested with Node.js 24.

## Installation

```sh
pnpm add -D @lint-suite/eslint-layer-packages eslint@^10.17.0 typescript@~6.0.3 typescript-eslint@^8.69.0
```

## Configuration

The plugin does not configure a parser. This flat config parses TypeScript files:

```js
import plugin from '@lint-suite/eslint-layer-packages';
import tseslint from 'typescript-eslint';

export default [
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    plugins: { 'layer-packages': plugin },
    rules: { 'layer-packages/layer-packages': 'error' }
  }
];
```

The rule needs no type information.

## The default table

A name is allowed only where this table says. Every other name of these packages is allowed everywhere, such as `RouterLink`, `TranslocoPipe`, `provideStore` or `FastifyBaseLogger`.

| Package                     | Names                                                                                          | Allowed in                               |
| --------------------------- | ---------------------------------------------------------------------------------------------- | ---------------------------------------- |
| `@angular/router`           | `Router`                                                                                       | `feature`, `domain-logic`                |
| `@angular/router`           | `ActivatedRoute`                                                                               | `feature`                                |
| `@angular/common`           | `Location`                                                                                     | `feature`, `domain-logic`                |
| `@angular/platform-browser` | `Title`, `Meta`                                                                                | `feature`, `domain-logic`                |
| `@angular/service-worker`   | `SwUpdate`, `SwPush`                                                                           | `feature`, `domain-logic`                |
| `@jsverse/transloco`        | `TranslocoService`, `translate`, `translateObject`, `translateSignal`, `translateObjectSignal` | `feature`, `domain-logic`                |
| `@ngxs/store`               | `Actions`                                                                                      | `feature`, `domain-logic`, `data-access` |
| `@ngxs/store`               | `Store`, `Select`, `select`, `dispatch`, `createSelectMap`, `createDispatchMap`                | only files `**/*.state.service.ts`       |
| `fastify`                   | `FastifyRequest`, `FastifyReply`                                                               | `feature`                                |

A file in no layer folder, such as `src/app/app.routes.ts` or a file in `config/`, may import every name that is bound to layers. The names that are bound to files are different: `Store` is reported everywhere outside `*.state.service.ts`, also in `config/` and in no layer.

## Options

| Option     | Type                             | Default         | Meaning                              |
| ---------- | -------------------------------- | --------------- | ------------------------------------ |
| `packages` | `Record<string, PackageEntry[]>` | the table above | The restricted names of each package |

An entry has these fields. It needs `names`, and `layers` or `files` or both:

| Field     | Meaning                                                                                                                                                                                              |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `names`   | The exported names. `default` is the default export.                                                                                                                                                 |
| `layers`  | The layer folders that may import the names: `feature`, `data-access`, `domain-logic`, `ui`, `common`, `utils`. An empty list forbids them in every layer folder. A file in no layer folder is free. |
| `files`   | Globs of the only files that may import the names, in every folder. They match the path below the workspace root, and know `*`, `**`, `?` and `{a,b}`.                                               |
| `message` | What to do instead. It is added to the report.                                                                                                                                                       |

With `layers` and `files` in one entry, a file must satisfy both.

Your packages are added to the default table. A package that is already there is replaced as a whole, so repeat the entries that you want to keep. An empty list turns a package off:

```js
export default {
  rules: {
    'layer-packages/layer-packages': [
      'error',
      {
        packages: {
          'date-fns': [{ names: ['format'], layers: ['utils'], message: 'Call formatDate() instead.' }],
          '@jsverse/transloco': []
        }
      }
    ]
  }
};
```

## What it checks

- `import { Router }`, `import type { Router }`, `import { Router as AppRouter }` and a default import. A type import counts too: a `Store` type in another file means that the store is passed around.
- `export { Router } from '@angular/router'`.
- `export * from '@angular/router'` and `export * as router from '@angular/router'`, in a file that may not import one of the restricted names. The report lists those names.
- `import * as ngxs from '@ngxs/store'`, by the members that the file reads: `ngxs.Store`, `ngxs['Store']`, the type `ngxs.Store` and `const { Store } = ngxs`. Each name is reported once, where it is read first.

The layer of a file is the layer folder closest to it, below the `src` folder of its project: `ui/order-card/utils/price.util.ts` is in `utils`. A project folder that is itself named `ui` or `common` is no layer, so `libs/ui/src/lib/back.component.ts` is in none. `config/` and `configs/` are no layers. A `config/` folder inside a layer folder belongs to that layer.

## What it does not check

- Files outside a `src/` folder.
- Test code: `*.spec.*`, `*.test.*`, `*.e2e.*`, `*.e2e-spec.*`, `*.stories.*`, `*.story.*`, `*.stub.*` and `*.mock.*`, also with a further suffix such as `order.spec.util.ts`, and every file below `test/`, `tests/`, `testing/`, `e2e/`, `__tests__/` or `__mocks__/`.
- Other entry points of a package. `@angular/common/http` is a package of its own for this rule.
- `import('…')`, the type `import('…').Router`, `require('…')` and `import name = require('…')`.
- A namespace that is passed on whole, such as `inject(readStore(ngxs))`, and a member with a computed name, such as `ngxs[name]`.
- A name that reaches the file through a file of your own. The rule looks at the package in the import, so it reports the file that exports the name, not the files behind it.
- Files of a project folder that is named like a layer but holds no layer folder. `eslint-plugin-boundaries` with the settings of `@lint-suite/lint-suite` sees `libs/ui/src/lib/back.component.ts` as `ui`; this rule sees no layer.

There is no autofix: the fix is another design, not another import.

## Why not `no-restricted-imports`

ESLint keeps one entry per rule and file: a later entry for `no-restricted-imports` or `@typescript-eslint/no-restricted-imports` replaces the earlier one with all its restrictions. This rule has an id of its own. Your entries for those two rules do not switch it off, and it does not switch off yours.

## Examples

Each snippet below is checked by this rule alone, not by an entire ESLint configuration. The first line of a snippet is the path of the file.

### Valid examples

```ts
// src/app/orders/ui/order-card.component.ts
import { RouterLink } from '@angular/router';
```

```ts
// src/app/orders/domain-logic/order.state.service.ts
import { Store } from '@ngxs/store';
```

```ts
// src/app/ngxs.config.ts
import { provideStore } from '@ngxs/store';
```

### Invalid examples

```ts
// src/app/orders/ui/order-card.component.ts
import { Router } from '@angular/router';
```

Give the component an output, and navigate in `feature/`.

```ts
// src/app/orders/feature/orders.component.ts
import { Store } from '@ngxs/store';
```

Select and dispatch in `order.state.service.ts`, and inject that service.

```ts
// src/orders/domain-logic/find-orders.ts
import type { FastifyRequest } from 'fastify';
```

Read the request in the handler in `feature/`, and pass its values on.

The named `layerPackagesRule` export is for composed plugin registries.
