# @lint-suite/eslint-file-kind-placement

An ESLint rule that compares the kind in a file name with the layer folder of the file. `order.guard.ts` belongs in `feature/`, so `data-access/order.guard.ts` is reported.

## Compatibility

Requires ESLint `^10.17.0` and TypeScript `>=6.0.3 <6.1.0`. The package is built and tested with Node.js 24.

## Installation

```sh
pnpm add -D @lint-suite/eslint-file-kind-placement eslint@^10.17.0 typescript@~6.0.3 typescript-eslint@^8.69.0
```

## Configuration

The plugin does not configure a parser. This flat config parses TypeScript files:

```js
import plugin from '@lint-suite/eslint-file-kind-placement';
import tseslint from 'typescript-eslint';

export default [
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    plugins: { 'file-kind-placement': plugin },
    rules: { 'file-kind-placement/file-kind-placement': 'error' }
  }
];
```

## Options

| Option  | Type                      | Default   | Meaning                             |
| ------- | ------------------------- | --------- | ----------------------------------- |
| `kinds` | `Record<string, Layer[]>` | see below | The layer folders of each file kind |

`Layer` is one of `feature`, `ui`, `domain-logic`, `data-access`, `utils` and `common`. The default map:

| Kind                                                                            | Folder            |
| ------------------------------------------------------------------------------- | ----------------- |
| `guard`, `handler`                                                              | `feature`         |
| `component`, `directive`                                                        | `feature` or `ui` |
| `action`, `actions`, `api`, `cache`, `client`, `db`, `engine`, `state`, `store` | `data-access`     |
| `interceptor`, `redirect`, `state.service`                                      | `domain-logic`    |
| `exception`, `state.type`                                                       | `common`          |
| `util`                                                                          | `utils`           |

Your entries are added to this map. An entry for a kind that is already there replaces its folders, and an empty list turns the kind off:

```js
export default {
  rules: {
    'file-kind-placement/file-kind-placement': ['error', { kinds: { mapper: ['utils'], handler: ['domain-logic'], redirect: [] } }]
  }
};
```

## What it checks

- The path of the file below the `src` folder of its project, the nearest folder with a `project.json` or `package.json`. Without `src`, the path below the project folder. So a library in `libs/common` is not a `common` layer, and the working directory of ESLint changes nothing. The code is not read.
- The kind is the end of the file name before the extension. The longest known kind wins: `order.state.service.ts` is a `state.service`.
- The folder is the layer folder closest to the file: `feature/common/order.guard.ts` is in `common`.

These files are not checked:

- A file outside the layer folders, such as `src/app.component.ts`.
- A file whose kind is not in the map, such as `order.service.ts` or `order.guard.stories.ts`.
- A `.spec`, `.test`, `.e2e` or `.d.ts` file, and a file under `test/`, `tests/`, `testing/`, `e2e/`, `*-e2e/`, `__tests__/`, `__mocks__/`, `fixtures/`, `stubs/` or `mocks/`.

## Known limits

- `type` is not in the default map, because `@lint-suite/eslint-type-placement` already reports a type outside `common/`. Without that rule, add `type: ['common']`.
- The kind is read after a dot only. `order-loader.ts` has no kind, so it is not checked.
- `const` is not in the default map, because constants sit in every layer.
- There is no autofix: a move changes the imports of other files.

## Examples

Each snippet below is checked by this rule alone, not by an entire ESLint configuration. The first line of a snippet is the path of the file.

### Valid examples

#### 1. A guard in `feature/`

```ts
// orders/feature/order.guard.ts
export const canOpenOrder = (): boolean => true;
```

#### 2. A state service in `domain-logic/`

```ts
// orders/domain-logic/order.state.service.ts
export class OrderStateService {}
```

#### 3. A file outside the layer folders

```ts
// src/app.component.ts
export class AppComponent {}
```

### Invalid examples

#### 1. A guard in `data-access/`

```ts
// orders/data-access/order.guard.ts
export const canOpenOrder = (): boolean => true;
```

Move the file to `orders/feature/`.

#### 2. A util in `feature/`

```ts
// orders/feature/order-total.util.ts
export const totalOf = (prices: number[]): number => prices.length;
```

Move the file to `orders/utils/`.

The named `fileKindPlacementRule` export is for composed plugin registries.
