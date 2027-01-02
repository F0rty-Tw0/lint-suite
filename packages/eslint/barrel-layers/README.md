# @lint-suite/eslint-barrel-layers

An ESLint rule for projects whose folders are layers, such as `ui/`, `feature/` and `domain-logic/`. It reports an import that reaches a forbidden layer through a barrel, which is a file that exports names of other files again.

`boundaries/dependencies` of `eslint-plugin-boundaries` judges the file that an import names. For `@app/core` that is `libs/core/src/index.ts`, which lies in no layer, so every import of it passes. This rule follows each name through the barrel to the file that declares it, and judges that file.

## Compatibility

Requires ESLint `^10.17.0` and TypeScript `>=6.0.3 <6.1.0`. The package is built and tested with Node.js 24.

The rule uses `@boundaries/config` 1.0.3 and `@boundaries/policies` 1.1.0, the engine of `eslint-plugin-boundaries` 7.4.5. Another version of the plugin can judge differently. The rule also runs as a JS plugin of Oxlint.

## Installation

```sh
pnpm add -D @lint-suite/eslint-barrel-layers eslint-plugin-boundaries@7.4.5 eslint-import-resolver-typescript eslint@^10.17.0 typescript@~6.0.3 typescript-eslint@^8.69.0
```

## Configuration

Give both rules the same `settings` and the same `policies`. The plugin does not configure a parser.

```js
import barrelLayers from '@lint-suite/eslint-barrel-layers';
import boundaries from 'eslint-plugin-boundaries';
import tseslint from 'typescript-eslint';

const layer = (type) => ({ element: { type } });
const noLayer = { element: { isUnknown: true } };
const anyLayer = { element: { isUnknown: false } };

const policies = [
  { from: noLayer, allow: [{ to: anyLayer }, { to: noLayer }] },
  { from: anyLayer, allow: [{ to: noLayer }] },
  { from: layer('ui'), allow: [{ to: layer('ui') }] },
  { from: layer('feature'), allow: [{ to: layer('{feature,ui,domain-logic}') }] },
  { from: layer('domain-logic'), allow: [{ to: layer('domain-logic') }] }
];

export default [
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    plugins: { boundaries, 'barrel-layers': barrelLayers },
    settings: {
      'boundaries/root-path': import.meta.dirname,
      'boundaries/elements': [
        { type: 'ui', pattern: '**/ui/**' },
        { type: 'feature', pattern: '**/feature/**' },
        { type: 'domain-logic', pattern: '**/domain-logic/**' }
      ],
      'import/resolver': { typescript: { alwaysTryTypes: true } }
    },
    rules: {
      'boundaries/dependencies': ['error', { default: 'disallow', policies }],
      'barrel-layers/barrel-layers': ['error', { policies }]
    }
  }
];
```

Keep `boundaries/dependencies` on. This rule is silent when the file that the import names is itself forbidden, because `boundaries/dependencies` reports that import.

The rule needs no type information.

## Options

| Option     | Type       | Default  | Meaning                                                     |
| ---------- | ---------- | -------- | ----------------------------------------------------------- |
| `policies` | `Policy[]` | required | The same list as in the option of `boundaries/dependencies` |

An import that no policy allows is forbidden, as with `default: 'disallow'` in `boundaries/dependencies`. ESLint refuses a config without `policies`. Oxlint accepts it, and then the rule checks nothing.

The rule reads these settings of `eslint-plugin-boundaries`: every setting that describes files and elements, `boundaries/root-path`, and `boundaries/dependency-nodes`. A kind of import that `boundaries/dependency-nodes` leaves out is not checked here either. A file that has no element and no category, or is ignored, is not checked.

## What it reports

| Code                                                                      | What is judged                          |
| ------------------------------------------------------------------------- | --------------------------------------- |
| `import { X } from`, `import X from`, `import type { X } from`            | the file that declares `X`              |
| `export { X } from`                                                       | the file that declares `X`              |
| `export * from`, `export * as all from`                                   | every file behind the barrel, each once |
| `import * as ns from`, then `ns.X`, the type `ns.X` or `const { X } = ns` | the file that declares `X`              |
| `import ns = require('…')`, then the same as for `import * as ns`         | the file that declares `X`              |
| `const { X } = await import()`, `(await import()).X`                      | the file that declares `X`              |
| `const ns = await import()`, then `ns.X`                                  | the file that declares `X`              |
| `import().then((m) => m.X)`, `import().then(({ X }) => X)`                | the file that declares `X`              |
| the type `import('…').X`                                                  | the file that declares `X`              |

Inside the barrels the rule follows renamed names, default exports, `export *`, `export * as ns`, a name that is imported first and exported later, barrels behind barrels, and barrels that import each other. A barrel can be a workspace package, or a file of the same project that lies in no layer, such as the API of a feature slice, `src/users/api/index.ts`.

The message names the file that declares the name, its layer, and what to do instead. The advice depends on the layer of the importing file.

### How a source is found

The rule asks TypeScript, with the `tsconfig.json` nearest to the importing file and the projects it refers to. `paths`, `customConditions`, `exports` of a `package.json` and sources that end in `.ts` work. It does not read the setting `import/resolver`.

Linked workspace packages are judged by their real path. Folders and files are looked up again after 10 seconds, and a changed barrel is read again at once, so an editor sees the change.

## What it does not check

- Test code: `*.spec.*`, `*.test.*`, `*.e2e.*`, `*.e2e-spec.*`, `*.stories.*`, `*.story.*`, `*.stub.*` and `*.mock.*`, and every file below `test/`, `tests/`, `testing/`, `e2e/`, `__tests__/` or `__mocks__/`. `boundaries/dependencies` does check direct imports there.
- npm packages. Nothing in `node_modules` is followed, except links to workspace packages.
- Calls of `require('…')`. `import name = require('…')` is checked.
- A namespace that is passed on whole, such as `show(ns)`, and a member that is only known at runtime, such as `ns[name]`.
- A dynamic `import()` that is kept or passed on, such as `const later = import('@app/core')` or `import('@app/core').then(show)`.
- A namespace behind a cast or `!`, such as `(ns as Core).X` and `ns!.X`, and a module that is assigned later, such as `({ X } = ns)` or `core = await import('@app/core')`.
- A barrel that builds a new value: after `import { X } from './x'; export const Y = X;` the barrel itself declares `Y`.
- A build that puts all declarations into one `.d.ts` file. The layers are gone there. A build that keeps the folders is followed.
- A name that no file exports. TypeScript reports it.
- The field `message` of a policy. It is accepted, but the report has the message of this rule.

## Valid examples

```ts
// apps/web/src/app/deck/feature/deck.component.ts
import { DeckService } from '@app/core';
```

```ts
// apps/web/src/app/deck/ui/deck-card.component.ts
import { ButtonComponent } from '@app/core'; // declared in libs/core/src/ui/button.component.ts
```

```ts
// src/orders/domain-logic/list-orders.ts
import { findUser } from '../../users/api'; // declared in src/users/data-access/find-user.ts
```

## Invalid examples

```ts
// libs/core/src/index.ts
export { DeckService } from './domain-logic/deck.service';
```

```ts
// apps/web/src/app/deck/ui/deck-card.component.ts
import { DeckService } from '@app/core';
```

```text
'DeckService' comes from 'libs/core/src/domain-logic/deck.service.ts', in the layer 'domain-logic'. The layer 'ui' must not import it, also not through '@app/core'. Pass the value in as an input, or inject the service in `feature`.
```

```ts
// src/orders/feature/orders.page.ts
import { findUser } from '../../users/api'; // declared in src/users/data-access/find-user.ts
```

Read and write through `domain-logic`.

```ts
// apps/web/src/app/deck/domain-logic/load-page.ts
const { DeckPage } = await import('@app/core'); // declared in libs/core/src/feature/deck.page.ts
```

Let `feature` connect the two. Only a pure function may move to `utils`, and only a type or constant to `common`.

The named `barrelLayersRule` export is for composed plugin registries.
