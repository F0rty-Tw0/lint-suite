# Boundaries

<!-- Generated file. Edit the examples in shared/rule-docs/src/examples, then run: pnpm exec nx run rule-docs:generate -->

This preset checks imports in JavaScript and TypeScript files, and each `package.json`. Below `src/`, it also keeps `fetch` in `data-access/` and `process.env` in `config/`.

- [Rules added by lint-suite](#rules-added-by-lint-suite)
- [From eslint-plugin-boundaries `recommended`](#from-eslint-plugin-boundaries-recommended)

## Rules added by lint-suite

### `local/barrel-layers`

The layer rules also hold for a name that comes through a barrel: the file that declares it decides. Pass the value in as an input, or use the service in `feature/`.

**Error**

Off in `*.stories.ts`

**Options**

See [`shared/rule-internals/src/common/boundaries.const.ts`](https://github.com/F0rty-Tw0/lint-suite/blob/master/shared/rule-internals/src/common/boundaries.const.ts)

**Wrong**

`src/orders/ui/order-total.ts`

```ts
import { orderTotal } from '../index';

export const label = `Total: ${orderTotal([1, 2])}`;
```

`src/orders/index.ts`

```ts
export { ORDER_LIMIT } from './common/order-limit';
export { orderTotal } from './domain-logic/order-total';
```

`src/orders/common/order-limit.ts`

```ts
export const ORDER_LIMIT = 10;
```

`src/orders/domain-logic/order-total.ts`

```ts
export const orderTotal = (prices: number[]): number => prices.reduce((sum, price) => sum + price, 0);
```

**Right**

`src/orders/ui/order-total.ts`

```ts
import { ORDER_LIMIT } from '../index';

export const label = (total: number): string => `Total: ${total} of ${ORDER_LIMIT}`;
```

`src/orders/index.ts`

```ts
export { ORDER_LIMIT } from './common/order-limit';
export { orderTotal } from './domain-logic/order-total';
```

`src/orders/common/order-limit.ts`

```ts
export const ORDER_LIMIT = 10;
```

`src/orders/domain-logic/order-total.ts`

```ts
export const orderTotal = (prices: number[]): number => prices.reduce((sum, price) => sum + price, 0);
```

Most useful for workspace packages: `boundaries/dependencies` sees only their `src/index.ts`, which is in no layer. The same goes for the API of a slice: `feature/` may not import a name from `../../users/api` that `data-access/` declares.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/barrel-layers#readme)

### `local/file-kind-placement`

Put a file in the layer folder of its kind. The kind is the part of the name before `.ts`: a `.guard.ts` file belongs in `feature/`, a `.api.ts` file in `data-access/`, a `.util.ts` file in `utils/`.

**Error**

Off in `package.json`

**Wrong**

`orders/data-access/order.guard.ts`

```ts
export const canOpenOrder = (): boolean => true;
```

**Right**

`orders/feature/order.guard.ts`

```ts
export const canOpenOrder = (): boolean => true;
```

A file outside the layer folders is not checked, and neither is a test file. Change the folders of a kind with the `kinds` option. With the option `filesWithoutLayer`, a file outside the layer folders is reported too, except the API of a feature slice, `api/index.ts`.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/file-kind-placement#readme)

### `local/layer-packages`

Import app-wide services from npm only in the layers where they belong: `Router` and `TranslocoService` in `feature/` and `domain-logic/`, `ActivatedRoute`, `FastifyRequest` and `FastifyReply` in `feature/`, and the `Store` of NGXS in a `*.state.service.ts` file.

**Error**

Off in `package.json`

**Wrong**

`src/orders/ui/order-card.ts`

```ts
import { inject } from '@angular/core';
import { Router } from '@angular/router';

export const openOrder = async (): Promise<boolean> => {
  const router = inject(Router);

  return router.navigateByUrl('/orders/1');
};
```

**Right**

`src/orders/feature/order-page.ts`

```ts
import { inject } from '@angular/core';
import { Router } from '@angular/router';

export const openOrder = async (): Promise<boolean> => {
  const router = inject(Router);

  return router.navigateByUrl('/orders/1');
};
```

`RouterLink`, `TranslocoPipe` and the other exports of these packages stay allowed. Tests are not checked. Change the list of a package with the `packages` option.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/layer-packages#readme)

### `modular-boundaries/dependency-checks`

Keep the dependencies in the `package.json` of a project in step with its code: add packages it imports, remove packages it does not use, and match the installed versions and the pnpm catalogs.

**Error**

Only in `package.json`

**Wrong**

`libs/dates/package.json`

```json
{
  "name": "@shop/dates",
  "dependencies": {}
}
```

`libs/dates/src/index.ts`

```ts
import { format } from 'date-fns';

export const orderDate = (date: Date): string => format(date, 'PP');
```

`pnpm-workspace.yaml`

```yaml
packages:
  - 'apps/*'
  - 'libs/*'
```

**Right**

`libs/dates/package.json`

```json
{
  "name": "@shop/dates",
  "dependencies": {
    "date-fns": "^4.1.0"
  }
}
```

`libs/dates/src/index.ts`

```ts
import { format } from 'date-fns';

export const orderDate = (date: Date): string => format(date, 'PP');
```

`pnpm-workspace.yaml`

```yaml
packages:
  - 'apps/*'
  - 'libs/*'
```

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/modular-boundaries#readme)

### `modular-boundaries/modular-boundaries`

Import only projects that the tags allow: `type:app` is imported by nobody, `layer:frontend` and `layer:backend` meet only in `layer:shared`. Spell the tags exactly: `type:libb` instead of `type:lib` is reported too.

**Error**

Off in `package.json`

**Options**

See [`shared/rule-internals/src/common/project-constraints.const.ts`](https://github.com/F0rty-Tw0/lint-suite/blob/master/shared/rule-internals/src/common/project-constraints.const.ts)

**Wrong**

`libs/ui/src/header.ts`

```ts
import { SHOP_NAME } from '@shop/web';

export const header = `Welcome to ${SHOP_NAME}`;
```

`libs/ui/package.json`

```json
{
  "name": "@shop/ui",
  "tags": ["type:lib"],
  "dependencies": {
    "@shop/web": "workspace:*"
  }
}
```

`apps/web/package.json`

```json
{
  "name": "@shop/web",
  "tags": ["type:app"]
}
```

`apps/web/src/index.ts`

```ts
export const SHOP_NAME = 'Corner Shop';
```

`pnpm-workspace.yaml`

```yaml
packages:
  - 'apps/*'
  - 'libs/*'
```

**Right**

`libs/ui/src/header.ts`

```ts
import { SHOP_NAME } from './shop-name';

export const header = `Welcome to ${SHOP_NAME}`;
```

`libs/ui/src/shop-name.ts`

```ts
export const SHOP_NAME = 'Corner Shop';
```

`libs/ui/package.json`

```json
{
  "name": "@shop/ui",
  "tags": ["type:lib"]
}
```

`apps/web/package.json`

```json
{
  "name": "@shop/web",
  "tags": ["type:app"]
}
```

`pnpm-workspace.yaml`

```yaml
packages:
  - 'apps/*'
  - 'libs/*'
```

Move shared code into a library. A project without tags may import everything.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/modular-boundaries#readme)

### `@typescript-eslint/no-restricted-imports`

Read files, databases and servers only in `data-access/`, and pass the result to the other layers.

**Error**

Off in `*.ts`, `package.json`, `*.stories.ts`

Other options in `src/data-access/*.ts`

See [`packages/lint-suite/src/lib/layer-restrictions.const.ts`](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/lint-suite/src/lib/layer-restrictions.const.ts)

**Options**

See [`packages/lint-suite/src/lib/layer-restrictions.const.ts`](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/lint-suite/src/lib/layer-restrictions.const.ts)

**Wrong**

`src/domain-logic/orders.ts`

```ts
import { readFileSync } from 'node:fs';

export const orderCount = (): number => readFileSync('orders.txt', 'utf8').split('\n').length;
```

**Right**

`src/domain-logic/orders.ts`

```ts
export const orderCount = (text: string): number => {
  const orders = text.split('\n');

  return orders.length;
};
```

`src/data-access/orders.ts`

```ts
import { readFileSync } from 'node:fs';

export const readOrders = (): string => readFileSync('orders.txt', 'utf8');
```

In `feature/`, `domain-logic/`, `ui/` and `data-access/`, `env` from `node:process` is reported too: use it in a `*.schema.ts` or `config/` file.

[Rule documentation](https://typescript-eslint.io/rules/no-restricted-imports/)

### `meaningful-barrel/meaningful-barrel`

Keep a barrel only when it hides something: it gathers two or more files and names what it exports. Otherwise delete it and import the files directly.

**Error**

Off in `package.json`

**Wrong**

`src/orders/index.ts`

```ts
export { total } from './total';
```

`src/orders/total.ts`

```ts
export const total = (prices: number[]): number => prices.reduce((sum, price) => sum + price, 0);
```

**Right**

`src/orders/index.ts`

```ts
export { tax } from './tax';
export { total } from './total';
```

`src/orders/tax.ts`

```ts
export const tax = (price: number): number => price * 0.2;
```

`src/orders/total.ts`

```ts
export const total = (prices: number[]): number => prices.reduce((sum, price) => sum + price, 0);
```

The root barrel of a project is always allowed: `src/index.ts` or `index.ts` in the project folder, or one that the `package.json` or a tsconfig `paths` alias names. So is the API of a feature slice, `api/index.ts`.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/meaningful-barrel#readme)

### `no-cross-slice-import/no-cross-slice-import`

Import from another feature slice only through its API, the file `api/index.ts` in the folder of the slice. Or move the shared code to a folder that is no slice, such as `common/`.

**Error**

Off in `package.json`

**Wrong**

`src/orders/feature/orders.ts`

```ts
import { isLongBook } from '../../books/domain-logic/is-long-book';

export const needsBox = (pages: number): boolean => isLongBook(pages);
```

`src/books/domain-logic/is-long-book.ts`

```ts
export const isLongBook = (pages: number): boolean => pages > 500;
```

**Right**

`src/orders/feature/orders.ts`

```ts
import { isLongBook } from '../../books/api';

export const needsBox = (pages: number): boolean => isLongBook(pages);
```

`src/books/api/index.ts`

```ts
export { isLongBook } from '../domain-logic/is-long-book';
```

`src/books/domain-logic/is-long-book.ts`

```ts
export const isLongBook = (pages: number): boolean => pages > 500;
```

A slice is a folder that holds a layer folder and stands beside another such folder in `src/`, `src/app/` or `src/lib/`. Its `api/` folder holds only `index.ts`, which re-exports names of its own slice, one by one and without `export *`. Slices that import each other in a circle are reported too. `src/lib/` has no API: there, only two slices that import each other are reported.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-cross-slice-import#readme)

### `no-restricted-globals`

**Error**

Only in `src/feature/*.ts`

**Options**

```json
[
  {
    "globals": [
      {
        "name": "fetch",
        "message": "Read and write the outside world in data-access/ or config/, and pass the result in."
      }
    ],
    "checkGlobalObject": true
  }
]
```

[Full entry on the Angular page](angular.md#no-restricted-globals)

### `no-restricted-properties`

**Error**

Off in `*.ts`, `package.json`, `*.stories.ts`

**Options**

```json
[
  {
    "object": "process",
    "property": "env",
    "message": "Use the environment only in a *.schema.ts or config/ file, and pass the parsed value in."
  }
]
```

[Full entry on the Angular page](angular.md#no-restricted-properties)

## From eslint-plugin-boundaries `recommended`

### `boundaries/dependencies`

Import only from the layers that your own layer may use. The layer of a file is its folder: `feature`, `ui`, `domain-logic`, `data-access`, `utils`, `common`, `config` or `test`.

**Error**

Off in `*.stories.ts`

**Options**

See [`shared/rule-internals/src/common/boundaries.const.ts`](https://github.com/F0rty-Tw0/lint-suite/blob/master/shared/rule-internals/src/common/boundaries.const.ts)

**Wrong**

`ui/pager.ts`

```ts
import { PAGE_SIZE } from '../feature/order-list';

export const pageCount = (total: number): number => {
  return Math.ceil(total / PAGE_SIZE);
};
```

`feature/order-list.ts`

```ts
export const PAGE_SIZE = 20;
```

**Right**

`ui/pager.ts`

```ts
import { PAGE_SIZE } from '../common/paging.const';

export const pageCount = (total: number): number => {
  return Math.ceil(total / PAGE_SIZE);
};
```

`common/paging.const.ts`

```ts
export const PAGE_SIZE = 20;
```

A `ui` file may not import from `feature`, but every layer may import from `common`. The file linked above lists the allowed imports of each layer. Only tests, stubs, mocks and test setup may import from `test`, and an `index.ts` outside `test` may not export a stub, a mock or anything below `test`.

[Rule documentation](https://www.jsboundaries.dev/docs/rules/dependencies/)
