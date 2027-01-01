# @lint-suite/eslint-util-purity

`@lint-suite/eslint-util-purity` is an ESLint rule for TypeScript utility modules. In production utility files, it prevents I/O, ambient browser or Node state, nondeterminism, side-effecting calls, and module-level mutable state. It also requires the name `*.util.ts` for files in a `utils/` folder.

## Install

Requires Node.js 24+, ESLint ^10.17.0, and TypeScript `>=6.0.3 <6.1.0`.

```sh
pnpm add -D @lint-suite/eslint-util-purity eslint@^10.17.0 typescript@">=6.0.3 <6.1.0" typescript-eslint
```

The plugin does not configure a TypeScript parser. Use `typescript-eslint` for TypeScript files:

```js
// eslint.config.js
import utilPurity from '@lint-suite/eslint-util-purity';
import tseslint from 'typescript-eslint';

export default [
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    plugins: { utilPurity },
    rules: { 'utilPurity/util-purity': 'error' }
  }
];
```

## Options

`bannedModules` defaults to:

```js
[
  'node:fs',
  'fs',
  'node:fs/promises',
  'fs/promises',
  'node:child_process',
  'child_process',
  'node:os',
  'os',
  'node:process',
  'process',
  'node:http',
  'http',
  'node:https',
  'https',
  'node:net',
  'net',
  'node:worker_threads',
  'worker_threads'
];
```

```js
rules: {
  'utilPurity/util-purity': ['error', { bannedModules: ['node:fs', 'fs'] }]
}
```

A configured `bannedModules` array replaces the default. A banned module is reported however it is reached: `import`, `export ... from`, `export * from`, `import x = require(...)`, and `import('...')` with a string literal or a template literal without expressions. Type-only declarations are allowed because they emit no runtime code: `import type`, `export type`, `export type *`, and `import type x = require(...)`. An import or re-export whose every specifier is marked inline `type` (`import { type X } from '...'`) is still reported: under `verbatimModuleSyntax` it compiles to `import {} from '...'`, which loads the module.

## Checked files

The rule checks every `.ts` file at any depth below a `utils/` folder, and every `*.util.ts` or `*.utils.ts` file anywhere. The `utils/` folder counts only below the `src` folder of the project, the nearest folder with a `project.json` or `package.json`. Without `src`, it counts below the project folder. So a library in `libs/utils` is not a `utils/` folder, and the working directory of ESLint changes nothing.

Not checked:

- `index.ts`, `public-api.ts`, `test-setup.ts`, `setup-vitest.ts`, `setup-jest.ts` and `setup-test.ts`.
- `*.spec.ts`, `*.test.ts`, `*.e2e.ts`, `*.spec-d.ts`, `*.test-d.ts`, `*.stub.ts`, `*.mock.ts`, `*.fixture.ts`, `*.harness.ts`, `*.stories.ts`, `*.config.ts` and `*.d.ts`.
- All files below `test/`, `tests/`, `testing/`, `e2e/`, `*-e2e/`, `__tests__/`, `__mocks__/`, `fixtures/`, `stubs/` or `mocks/`. A `.spec.util.ts` file outside those folders is checked.

A checked file below `utils/` whose name does not end in `.util.ts` is reported once, on top of any impure code in it. Files in a `common/` folder below `utils/` may have other names, because they hold types and constants.

## Names

A call counts by where its name comes from. `inject` from `@angular/core`, `timer`, `interval` and `animationFrames` from `rxjs`, and the timers from `node:timers` are reported under any local name. A function with one of these names that the file declares or imports from elsewhere passes, and so does a parameter or variable named like a global, such as `history`.

## Examples

Each snippet is checked by this rule alone. The filename comment is part of the fixture.

### Valid examples

#### 1. Deterministic string transformation

```ts
// src/utils/slug.util.ts
export const slug = (value: string): string => value.trim().toLowerCase();
```

#### 2. Non-banned dependency

```ts
// src/utils/parse.util.ts
import { z } from 'zod';
export const parse = (value: unknown) => z.string().parse(value);
```

#### 3. Module-level immutable primitive

```ts
// src/utils/limit.util.ts
const LIMIT = 10;
export const capped = (value: number): number => Math.min(value, LIMIT);
```

#### 4. Mutable collection created per call

```ts
// src/utils/unique.util.ts
export const unique = (values: string[]): string[] => [...new Set(values)];
```

#### 5. Test utility under `test/`

```ts
// src/test/utils/read.spec.util.ts
import { readFileSync } from 'node:fs';
export const readFixture = (file: string): string => readFileSync(file, 'utf8');
```

#### 6. Type-only import from a banned module

```ts
// src/utils/size.util.ts
import type { Stats } from 'node:fs';
export const size = (stats: Stats): number => stats.size;
```

#### 7. Fixed date and shadowed global name

```ts
// src/utils/epoch.util.ts
export const epoch = (): Date => new Date(0);
export const pick = (fetch: string[]): string[] => fetch;
```

#### 8. Lookup table that never changes

A module-level `Set` or `Map` passes when the file only reads it and does not export it, or when its type is `ReadonlySet` or `ReadonlyMap`.

```ts
// src/utils/genre.util.ts
const FICTION = new Set(['novel', 'poetry']);
export const LABELS: ReadonlyMap<string, string> = new Map([['novel', 'Novel']]);
export const isFiction = (genre: string): boolean => FICTION.has(genre);
```

#### 9. Browser type in a type position

```ts
// src/utils/width.util.ts
export const width = (view: Window): number => view.innerWidth;
export type View = typeof window;
```

### Invalid examples

#### 1. Banned filesystem import

```ts
// src/utils/read.util.ts
import { readFileSync } from 'node:fs';
export const read = (file: string): string => readFileSync(file, 'utf8');
```

#### 2. Module-level `let`

```ts
// src/utils/counter.util.ts
let counter = 0;
export const next = (): number => ++counter;
```

#### 3. Module-level `Map` that the file changes

A `Set` or `Map` that the file changes, exports without a readonly type, or passes to another function is reported. So is every module-level `WeakMap` and `WeakSet`.

```ts
// src/utils/cache.util.ts
const cache = new Map<string, string>();
export const remember = (key: string, value: string): Map<string, string> => cache.set(key, value);
```

#### 4. Ambient process or browser state

`process`, `globalThis`, `window`, `document`, `localStorage`, `sessionStorage`, `console`, `navigator`, `location`, `history`, `CSS`, `MutationObserver`, `ResizeObserver` and `IntersectionObserver` are reported.

```ts
// src/utils/environment.util.ts
export const mode = (): string | undefined => process.env['NODE_ENV'];
export const language = (): string => navigator.language;
```

#### 5. Nondeterministic clock

`Date.now()`, `new Date()` without arguments, `Math.random()`, `performance.now()`, and `crypto.randomUUID()` are reported.

```ts
// src/utils/timestamp.util.ts
export const timestamp = (): number => Date.now();
export const today = (): Date => new Date();
```

#### 6. Side-effecting timer call

`setTimeout`, `setInterval`, `queueMicrotask`, `setImmediate`, `requestAnimationFrame`, `fetch`, `matchMedia`, `inject`, and `require` calls are reported.

```ts
// src/utils/defer.util.ts
export const defer = (): void => setTimeout(() => {}, 10);
```

#### 7. I/O inside a non-exported helper

Every node in the file is checked, so I/O is reported at its call site even when only a local helper performs it.

```ts
// src/utils/load.util.ts
const get = (url: string): Promise<Response> => fetch(url);
export const load = (url: string): Promise<Response> => get(url);
```

#### 8. Re-export or dynamic import of a banned module

```ts
// src/utils/files.util.ts
export { readFileSync } from 'node:fs';
export const load = () => import('node:fs');
```

#### 9. Ambient global reached through an alias

An ambient global or impure call name used as a value outside member access or a direct call is reported, unless a local binding shadows it.

```ts
// src/utils/environment-alias.util.ts
const { env } = process;
const get = fetch;
export const run = (tasks: (() => void)[]): void => tasks.forEach(queueMicrotask);
```

#### 10. Wrong file name in `utils/`

```ts
// src/utils/slug.ts
export const slug = (value: string): string => value.trim().toLowerCase();
```

The named `utilPurityRule` export is for composed plugin registries.

## Limits

The rule reads one file at a time. It does not report:

- a util that imports a function from another module which performs I/O, such as `import { readConfig } from '../data-access/config.ts'`. The `lint-suite` `boundaries` config closes this at the architecture level: `utils` may import only `utils` and `common`;
- a dynamic `import()` whose specifier is only known at runtime, such as a variable or a template literal with an expression;
- member access on an impure call name, such as `fetch.bind(null)`;
- a module-level `const` array or object that a function mutates, such as `const seen: string[] = []` with `seen.push(...)`. Constant lookup tables use the same shape, so the rule leaves both alone;
- a misnamed file in a library whose own root folder is named `utils`, when ESLint runs inside that folder.
