# @lint-suite/eslint-no-unused-exports

`@lint-suite/eslint-no-unused-exports` is an ESLint rule for TypeScript projects that finds exported names and export-only modules with no importing project file. It uses the TypeScript program, so it is intended for project-wide API cleanup rather than isolated-file linting.

## Install

Requires Node.js 24+, ESLint ^10.17.0, and TypeScript `>=6.0.3 <6.1.0`.

```sh
pnpm add -D @lint-suite/eslint-no-unused-exports eslint@^10.17.0 typescript@">=6.0.3 <6.1.0" typescript-eslint
```

This rule needs type-aware `typescript-eslint` parsing and a real `tsconfig.json`. Installing the plugin does not configure a parser or TypeScript project.

```json
// tsconfig.json
{
  "compilerOptions": { "strict": true },
  "include": ["src/**/*.ts"]
}
```

```js
// eslint.config.js
import noUnusedExports from '@lint-suite/eslint-no-unused-exports';
import tseslint from 'typescript-eslint';

export default tseslint.config({
  files: ['src/**/*.ts'],
  languageOptions: {
    parser: tseslint.parser,
    parserOptions: { projectService: true }
  },
  plugins: { noUnusedExports },
  rules: { 'noUnusedExports/no-unused-exports': 'error' }
});
```

## Options

`entryPoints` is an array of glob patterns for files whose exports are public. The default is:

```js
[
  '**/main.ts',
  '**/main.*.ts',
  '**/public-api.ts',
  '**/src/index.ts',
  '**/*.config.ts',
  '**/*.config.mts',
  '**/*.config.cts',
  '**/*.spec.ts',
  '**/*.spec.util.ts',
  '**/*.stub.ts',
  '**/*.mock.ts',
  '**/*.d.ts',
  '**/*.stories.ts',
  '**/environment*.ts'
];
```

```js
rules: {
  'noUnusedExports/no-unused-exports': ['error', {
    entryPoints: ['src/public-api.ts']
  }]
}
```

A pattern such as `src/public-api.ts` starts from the project folder of the file, the nearest one with a `package.json` or `project.json`, or from its workspace root. A pattern that starts with `**/` matches at any depth.

Your array replaces the default list, so repeat the defaults that you still need.

Some files are entry points whatever `entryPoints` says:

- Files that the nearest `package.json` names in `exports`, `main`, `module`, `types` or `typings`.
- The `index.ts` in the root folder of a project, next to a `package.json`, `project.json` or `ng-package.json`.
- An `index.ts` that a `paths` alias in the `tsconfig.json` names. A `*` in the target matches any path, so `"@app/*": ["libs/*/src/index.ts"]` names the barrel of every library. The target may leave out `.ts`, as in `"libs/*/src/index"`.
- A file in a test folder below the `tsconfig.json`: `test/`, `tests/`, `testing/`, `e2e/`, `*-e2e/`, `__tests__/`, `__mocks__/`, `fixtures/`, `stubs/` or `mocks/`. Specs are often in a `tsconfig.json` of their own, so their imports may not be seen.

Any other `index.ts` is an inner barrel. The rule reports it when no file imports it, and reports a name that it re-exports when no file imports that name.

In `exports`, every condition counts. A `*` matches any path, as in Node.js:

```json
{
  "exports": {
    ".": { "development": "./src/api.ts", "default": "./dist/api.js" },
    "./utils/*.ts": "./src/utils/*.ts"
  }
}
```

Here `src/api.ts` and every `.ts` file below `src/utils` are entry points. A built file stands for its source: the rule replaces output folders such as `dist` or `esm` with `src`, so `./dist/orders/index.js` makes `src/orders/index.ts` an entry point. When your build renames files, list the source in `entryPoints`. A changed `package.json` is read again after 10 seconds.

## Specs in a project of their own

A library often leaves its specs out of `tsconfig.lib.json` and lists them in a `tsconfig.spec.json` in the same folder. The rule reads the files of that `tsconfig.spec.json` too, and the files below the folder that they import, such as stubs. An export that only they import is in use. In an editor, a changed spec counts after 10 seconds at most.

## Known limit

The rule sees the files of one TypeScript project and of the `tsconfig.spec.json` beside it. An export that only a spec imports is reported when the specs are in a project with another name or folder. Move the export to a test folder, drop `export`, or list the file in `entryPoints`.

## Examples

Each fixture below is checked by this rule alone, with the shown files included by the `tsconfig.json` above. Examples marked **entry point** use the default `entryPoints`; changing that option changes which files are exempt.

### Valid examples

#### 1. Named export imported by a sibling

```ts
// src/value.ts
export const value = 1;

// src/consumer.ts
import { value } from './value.ts';
console.log(value);
```

#### 2. Type export imported with `import type`

```ts
// src/user.type.ts
export type User = { id: string };

// src/consumer.ts
import type { User } from './user.type.ts';
const user: User = { id: 'u1' };
```

#### 3. Export used through a barrel

```ts
// src/feature.ts
export const feature = 'on';

// src/index.ts — entry point
export { feature } from './feature.ts';

// src/main.ts — entry point
import { feature } from './index.ts';
console.log(feature);
```

#### 4. Export reached through a star barrel

```ts
// src/feature.ts
export const feature = 'on';

// src/public-api.ts — entry point
export * from './feature.ts';
```

#### 5. Export in a module cycle

```ts
// src/a.ts
import { b } from './b.ts';
export const a = b + 1;

// src/b.ts
import { a } from './a.ts';
export const b = a + 1;
```

### Invalid examples

#### 1. Export nobody imports

```ts
// src/orphan.ts
export const orphan = 'remove me';
```

#### 2. Unimported module with multiple exports

```ts
// src/orphan-module.ts
export const first = 1;
export const second = 2;
```

The rule reports the module as never imported.

#### 3. Unused export beside a used export

```ts
// src/values.ts
export const used = 1;
export const unused = 2;

// src/consumer.ts
import { used } from './values.ts';
console.log(used);
```

The rule reports `unused`.

#### 4. Dead barrel re-export

```ts
// src/feature.ts
export const feature = 1;

// src/barrel.ts
export { feature } from './feature.ts';
```

The rule reports the re-export and its origin because no project file imports the barrel.

#### 5. Dead star barrel

```ts
// src/feature.ts
export const feature = 1;

// src/barrel.ts
export * from './feature.ts';
```

The rule reports the unused barrel module and the export reached only through it.

#### 6. Dead name behind an inner barrel

```ts
// src/orders/total.ts
export const total = 1;
export const tax = 2;

// src/orders/index.ts
export { total, tax } from './total.ts';

// src/main.ts — entry point
import { total } from './orders/index.ts';
console.log(total);
```

The rule reports `tax` in both files.

The named `noUnusedExportsRule` export is for composed plugin registries.
