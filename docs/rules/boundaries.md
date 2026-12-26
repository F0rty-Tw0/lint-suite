# Boundaries

<!-- Generated file. Edit the examples in shared/rule-docs/src/examples, then run: pnpm exec nx run rule-docs:generate -->

This preset checks imports in JavaScript and TypeScript files, and each `package.json`.

- [Rules added by lint-suite](#rules-added-by-lint-suite)
- [From eslint-plugin-boundaries `recommended`](#from-eslint-plugin-boundaries-recommended)

## Rules added by lint-suite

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

A file outside the layer folders is not checked, and neither is a test file. Change the folders of a kind with the `kinds` option.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/file-kind-placement#readme)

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

Do not import a project with the tag `type:app` into another project. Move the shared code into a library. Spell the tags exactly: `type:libb` instead of `type:lib` is reported too.

**Error**

Off in `package.json`

**Options**

```json
[
  {
    "depConstraints": [
      {
        "sourceTag": "type:lib",
        "notDependOnLibsWithTags": [
          "type:app"
        ]
      },
      {
        "sourceTag": "type:app",
        "notDependOnLibsWithTags": [
          "type:app"
        ]
      },
      {
        "sourceTag": "*",
        "onlyDependOnLibsWithTags": [
          "*"
        ]
      }
    ]
  }
]
```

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

A library may be used by every project, so the app can import the shared code from there too.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/modular-boundaries#readme)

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
