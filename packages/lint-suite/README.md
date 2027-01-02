# Lint Suite — ESLint, Stylelint, and Prettier configs for TypeScript and Angular

`lint-suite` provides composable ESLint flat configs for JavaScript, TypeScript, Angular, RxJS, Vitest, and Playwright, plus standalone Stylelint and Prettier presets. Use the framework-agnostic `recommended` config as a baseline, then add the framework and testing configs your project needs.

The suite includes custom rules for TypeScript code structure, unused exports, unused Angular instance fields, and mismatches between Angular template classes and CSS/SCSS selectors. Each custom rule is also available as an independent `@lint-suite` package when you do not need the full preset.

## Quick navigation

- [Installation](#installation) and [ESLint flat config setup](#usage)
- [Available configurations](#available-configurations)
- [Valid and invalid TypeScript examples](#examples)
- [Standalone custom rule packages](#standalone-custom-rules)
- [Angular rule customization](#unused-angular-instance-fields)
- [Stylelint and Prettier presets](#stylelint-and-prettier-presets)

## Features

- **TypeScript Linting**: Strict typing rules, v8 type-safety replacements, consistent imports, and code organization
- **Angular Support**: Component best practices (including Signals), Angular 21+ template rules, and modern control flow. `@angular-eslint/prefer-service-decorator` needs Angular 22; turn it off on an older version
- **RxJS Guidelines**: Observable patterns, Finnish notation, subject encapsulation, and operator safety
- **Code Style**: Formatting rules, line limits, and structural consistency
- **Accessibility**: ARIA validation, keyboard events, and semantic HTML
- **Testing**: Vitest and Playwright configurations with best-practice rules
- **Servers**: Opt-in `fastify` preset for servers on Fastify and Pino
- **Prettier**: Automatic disabling of formatting rules that conflict with Prettier (`eslint-config-prettier`)
- **Prettier config**: Standalone formatting preset (subpath `lint-suite/prettier`) with the suite's house defaults and Angular/HTML overrides
- **Stylelint**: Standalone preset for SCSS, CSS and inline Angular component styles (subpath `lint-suite/stylelint`) with standard + recess-order + BEM selector enforcement (`lint-suite/bem-pattern`), `lint-suite/no-commented-out-code` and `lint-suite/no-unused-classes`
- **Architecture**: Folder layer boundaries with `eslint-plugin-boundaries`, and workspace project boundaries by tag with `@lint-suite/eslint-modular-boundaries`
- **Additional Support**: JSON (with comment support for tsconfig), Storybook CSF enforcement

## Installation

```bash
pnpm add -D lint-suite
```

## Standalone custom rules

All 35 custom rules also have independently versioned scoped packages.
Installing one does not install this umbrella or its unrelated presets.
For example:

```bash
pnpm add -D @lint-suite/eslint-arrow-fits-line eslint typescript typescript-eslint
```

```js
import arrow from '@lint-suite/eslint-arrow-fits-line';
import tseslint from 'typescript-eslint';

export default [
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    plugins: { arrow },
    rules: { 'arrow/arrow-fits-line': 'error' }
  }
];
```

The [package catalog](https://github.com/F0rty-Tw0/lint-suite#standalone-custom-rules)
lists every package and its rule key. Each ESLint rule key matches its
package name without the `@lint-suite/eslint-` prefix. The Stylelint packages are
`@lint-suite/stylelint-bem-pattern`, with rule ID `lint-suite/bem-pattern`,
`@lint-suite/stylelint-no-commented-out-code`, with rule ID
`lint-suite/no-commented-out-code`, and
`@lint-suite/stylelint-no-unused-classes`, with rule ID
`lint-suite/no-unused-classes`.

Avoid enabling a standalone rule alongside the corresponding umbrella rule.

## Dependencies

```bash
pnpm add -D eslint typescript typescript-eslint eslint-config-prettier
```

If you use the Prettier preset (`lint-suite/prettier`), also install its peer dependency:

```bash
pnpm add -D prettier
```

## Usage

Create an `eslint.config.mjs` file in your project root:

```js
import { recommended } from 'lint-suite/eslint';

export default [...recommended];
```

The packages ship as ESM. Use Node.js 24 with the current ESLint,
TypeScript, and Angular toolchain.

Or selectively include configurations:

```js
import { base, javascript, typescript, prettier } from 'lint-suite/eslint';

export default [
  ...base,
  ...javascript,
  ...typescript,
  ...prettier // Must be last to disable conflicting formatting rules
];
```

### Composing framework configs on top

`recommended` is intentionally framework-agnostic — it ships only the language + architecture + format baseline (`base`, `javascript`, `typescript`, `json`, `boundaries`, `prettier`). Add the framework/tooling configs your project actually uses:

```js
import { recommended, angular, angularTemplate, rxjs, vitest } from 'lint-suite/eslint';

export default [...recommended, ...angular, ...angularTemplate, ...rxjs, ...vitest];
```

`recommended` already ends with `prettier`. The composable configs above are rule-only, so appending them after `recommended` is safe — but if a config you add re-enables a formatting rule, append `...prettier` again at the very end.

Put `angular` and `vitest` after `recommended`. Each sets `no-restricted-syntax` with the entries of `typescript` plus its own, and ESLint replaces the options of a rule instead of merging them. For the same reason, an own `no-restricted-syntax` entry has to repeat the ones you want to keep; `eslint --print-config <file>` shows them. The same goes for `no-restricted-globals` and `@typescript-eslint/no-restricted-types`, which `angular` sets.

`angular` bans browser globals such as `window` only in files below a `src/` folder. Scripts beside it, such as the service worker and the content scripts of a browser extension in `extension/`, have no injector and may use them. Angular code outside `src/` is not checked either. To check it too, copy the `no-restricted-globals` entry that `eslint --print-config` shows for a file in `src/` that is in no layer folder. Limit its `files` to the folder outside `src/`, and ignore the tests, stories, stubs, mocks, test setup, workers, `*.util.ts` files and `main.ts` there.

The entries of `angular` and `vitest` read one file and no types. Know these limits:

- A browser global read as a member, such as `globalThis.navigator`, is not reported. It is in the [layer folders that may not call `fetch`](#the-outside-world-stays-in-data-access).
- `typeof window` and `typeof IntersectionObserver` are reported like any other use, because ESLint's `no-restricted-globals` cannot tell them apart. Ask `isPlatformBrowser(inject(PLATFORM_ID))`, or keep `inject(DOCUMENT)` in a field and look for the observer on its `defaultView`.
- A boolean without `is`, `has`, `should` or `can` in its name is reported: `expect(open).toBeTruthy()`. Write `toBe(true)`.
- A last `toBeDefined()` passes when a test beside it checks a value, because it may guard that check. `toBeTruthy()` does not pass.
- `expect(order.id).toBeDefined()` passes. A generated id or a time has no fixed value to compare.

Fields of a component or directive have this order: `inject()`, then inputs, outputs and models, then the rest. A field that reads from an injected one, such as `isOnline = this.device.isOnline`, belongs to the rest, see [Call results without a name](#call-results-without-a-name). A field after the constructor is reported in Angular classes only. That is why `angular` does not use `@typescript-eslint/member-ordering`, which checks every class.

### Fastify servers

`fastify` holds the rules for a server on Fastify and Pino. It is not part of `recommended`. Add it after `recommended`, in the config of the server project:

```js
import { recommended, fastify, vitest } from 'lint-suite/eslint';

export default [...recommended, ...fastify, ...vitest];
```

What it reports, and what to write instead:

```ts
// Wrong
await fetch(url);
throw new HttpError(response.status);
request.log.error({ error }, 'Order failed');
app.log.info('Order sent'); // in feature/ and domain-logic/
console.error('Order failed');
process.stdout.write('Order sent');

// Right
await fetch(url, { signal: AbortSignal.timeout(5000) });
throw new HttpError(502);
request.log.error({ err: error }, 'Order failed');
request.log.info('Order sent');
```

When one config covers more projects, limit it to the server:

```js
import { defineConfig } from 'eslint/config';
import { recommended, fastify } from 'lint-suite/eslint';

export default defineConfig(...recommended, { files: ['apps/api/**/*.ts'], extends: [fastify] });
```

`angular` and `fastify` each set the list of `no-restricted-syntax`, so in one config the later one wins. Keep them on separate files, as above.

The preset sees only fixed names in `.ts` files, not in `.mts` and `.cts` files:

- `new HttpError(status)` passes, and so does the status of a variable that is not called `response`.
- `this.app.log` passes, and so does a `log` that a function takes out of its parameter.
- Handing the logger to a function or a constructor passes, because that writes no log line: `useAppLogger(app.log)`. Only a direct argument passes, so `run({ log: app.log })` is reported.

The preset sets `no-restricted-syntax` and `no-restricted-properties`. If your own config sets one of them later for the same files, your list replaces the whole list of the preset.

## Available Configurations

| Configuration                                                                                           | Description                                                                                                                                                     |
| ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`base`](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/base.md)                        | Core JavaScript rules, formatting, and complexity limits                                                                                                        |
| [`javascript`](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/javascript.md)            | JavaScript-specific rules (`@eslint/js` recommended)                                                                                                            |
| [`typescript`](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/typescript.md)            | TypeScript strict typing, imports, and naming conventions                                                                                                       |
| [`angular`](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/angular.md)                  | Angular component best practices with Signal support                                                                                                            |
| [`angularTemplate`](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/angular-template.md) | HTML template rules with accessibility and performance, plus `no-unstyled-classes`, `no-modifier-without-base`, `bem-class-pattern` and `no-commented-out-code` |
| [`rxjs`](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/rxjs.md)                        | Observable patterns, operator safety, and subscriptions                                                                                                         |
| [`vitest`](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/vitest.md)                    | Vitest testing rules and matcher improvements, and a spec beside each module                                                                                    |
| [`playwright`](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/playwright.md)            | Playwright e2e locator and matcher best practices                                                                                                               |
| [`fastify`](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/fastify.md)                  | Fastify and Pino server rules: `fetch` with a `signal`, error logs, own status codes (opt-in)                                                                   |
| [`json`](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/json.md)                        | JSON linting with comment support for tsconfig/vscode                                                                                                           |
| [`storybook`](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/storybook.md)              | Storybook CSF enforcement                                                                                                                                       |
| [`boundaries`](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/boundaries.md)            | Import rules between folder layers, feature slices and tagged projects; files, servers and the environment stay in their folders                                |
| `prettier`                                                                                              | Disables rules that conflict with Prettier (use last)                                                                                                           |
| **`recommended`**                                                                                       | **Baseline only: `base` + `javascript` + `typescript` + `json` + `boundaries` + `prettier` — compose the rest on top**                                          |

**Angular project analysis:** The `angular` preset enables `projectService:
true` and project analysis for `lint-suite-angular/no-unused-angular-fields`.
It counts exact reads in the configured TypeScript/Angular Program, including
external parent templates/TypeScript, subclasses, and Angular interface
implementations; code outside that Program is unknowable. Project mode also
reports unused public/protected directive members.

Direct rule usage also defaults to project analysis; select `analysis:
'local'` explicitly for local analysis. `allowEffectFields` is opt-in. After
cross-file or template changes, do not use ESLint `--cache` for correctness
gates; run a full non-cached lint such as `eslint --no-cache`.

The same goes for `local/spec-beside-module` of the `vitest` preset. With
`eslint --cache`, its error stays after you add the spec, because the module
itself did not change. `local/component-folder`, `local/barrel-layers`,
`no-cross-slice-import`, `meaningful-barrel`, `local/file-kind-placement` and
`local/type-placement` read other files or folders too, so their cached result
can be out of date as well.

## Disk cache

`no-unstyled-classes`, `no-unused-classes` and `component-folder` cache parsed
component metadata, stylesheets, and templates in memory and mirror those entries to
`node_modules/.cache/lint-suite/` under the current working directory at
process exit. `barrel-layers`, `no-cross-slice-import` and `modular-boundaries`
do the same with the exports of files and with config files. Each cache is isolated by its owning
scoped plugin's package name, version, and cache format. Upgrading one plugin
invalidates its own entries without reusing or overwriting the cache of another.

Entries are also invalidated by file mtime and size. Malformed disk entries
are discarded and rebuilt. Set `LINT_SUITE_CACHE_DIR` to choose a directory,
or `LINT_SUITE_CACHE=0` to keep caching in memory only.

The Angular instance-field rule maintains a separate in-memory project
usage index; it does not use this disk cache.

## Customization

You can override any rules by adding a `rules` section to your ESLint config:

```js
import { typescript, prettier } from 'lint-suite/eslint';

export default [
  ...typescript,
  {
    rules: {
      '@typescript-eslint/explicit-function-return-type': 'off'
    }
  },
  ...prettier
];
```

### Layer boundaries

`boundaries/dependencies` finds the layer of a file from its folder (`feature`,
`ui`, `domain-logic`, `data-access`, `utils`, `common`, `config` or `configs`,
`test`). It looks from the workspace root, the nearest folder at or above the
working directory with a `pnpm-workspace.yaml`, `nx.json`, `.moon/workspace.yml`,
a `package.json` with `workspaces`, or a root `turbo.json`. So `eslint .` in a
project folder reports the same as a run in the root. To use another folder, set
`settings: { 'boundaries/root-path': '/absolute/path' }` in a later entry.

- Production code does not import from `test`. Tests, stories, stubs, mocks and
  test setup files may.
- An `index.ts` outside `test` does not export a stub, a mock or anything below
  `test`. A library with only test helpers can live in a `testing` folder, which
  the rule leaves alone.
- `feature`, `domain-logic` and `data-access` may import `config`. `ui`, `utils`
  and `common` may not: pass the value in as an input or a parameter.

### Workspace project boundaries

The `boundaries` config enables `modular-boundaries/modular-boundaries` from
[`@lint-suite/eslint-modular-boundaries`](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/modular-boundaries#readme).
It reads pnpm, npm, Nx, Turborepo and moon workspace files and checks imports
between workspace projects. Outside a workspace it does nothing. It also turns
on `modular-boundaries/dependency-checks` for each workspace project's own
`package.json` (the root manifest is skipped): missing, unused and mismatched
dependencies, and pnpm catalog drift.

The preset's constraints say which tagged project may import which:

| Tag              | May import only                  |
| ---------------- | -------------------------------- |
| `type:lib`       | `type:lib`                       |
| `type:app`       | `type:lib`                       |
| `layer:frontend` | `layer:frontend`, `layer:shared` |
| `layer:backend`  | `layer:backend`, `layer:shared`  |
| `layer:shared`   | `layer:shared`                   |

A project with two of these tags follows both rows, and may not import a
project without such a tag. Untagged projects, and projects with other tags
only, may import anything. A tag that looks like a typo of a tag in the table,
such as `type:libb`, is reported at the import, once per file. Until you correct
it, imports of that project get no other tag report. Tag a project in `project.json`
`tags`, `package.json` `nx.tags`, or a top-level `package.json` `tags` array:

```json
{ "name": "@acme/web", "tags": ["type:app"] }
```

The rule's default checks also run: cycles between projects, relative imports
into another project, self-imports by package name, and packages a project's
own `package.json` does not declare, also when a tsconfig `paths` alias leads
to them. That last check includes tooling
installed only at the workspace root, such as `vitest` imported from a
package's specs; declare it in the package's `devDependencies`, or set
`checkUndeclaredDependencies: false`.

To change the options, set the rule again in a later entry. ESLint replaces
options rather than merging them, so repeat the `depConstraints` you keep:

```js
import { recommended } from 'lint-suite/eslint';

export default [
  ...recommended,
  {
    rules: {
      'modular-boundaries/modular-boundaries': [
        'error',
        {
          depConstraints: [
            { sourceTag: 'type:lib', onlyDependOnLibsWithTags: ['type:lib'] },
            { sourceTag: 'type:app', onlyDependOnLibsWithTags: ['type:lib'] },
            { sourceTag: 'layer:frontend', onlyDependOnLibsWithTags: ['layer:frontend', 'layer:shared'] },
            { sourceTag: 'layer:backend', onlyDependOnLibsWithTags: ['layer:backend', 'layer:shared'] },
            { sourceTag: 'layer:shared', onlyDependOnLibsWithTags: ['layer:shared'] },
            { sourceTag: '*', onlyDependOnLibsWithTags: ['*'] }
          ],
          checkUndeclaredDependencies: false
        }
      ]
    }
  }
];
```

With `eslint --cache`, a cycle created by editing one file is not reported in
other, unchanged files until they are linted again.

### Feature slices

The `boundaries` config enables `no-cross-slice-import/no-cross-slice-import`
from
[`@lint-suite/eslint-no-cross-slice-import`](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-cross-slice-import#readme).
A slice is a folder that holds a layer folder (`feature/`, `domain-logic/`,
`data-access/` or `ui/`) and stands beside another such folder in `src/` or
`src/app/`. A slice imports another one only through its API, the file
`api/index.ts` in the folder of the slice, and never imports `shell/`:

```ts
// src/users/api/index.ts
export type { User } from '../common/user.type';

export { isProUser } from '../domain-logic/is-pro-user';
```

```ts
// src/orders/feature/orders.routes.ts
import { isProUser } from '../../users/api'; // fine
import { UserCard } from '../../users/ui/user-card'; // reported
```

- `api/` holds only `index.ts`, and that file only re-exports names of its own
  slice, one by one. `export *`, a declaration, or a name from `shared/` is
  reported.
- Slices that import each other in a circle are reported, also through their
  APIs. Move what they share to a folder that is no slice.
- The layer rules hold behind the API too: `feature/` may not import a name that
  `data-access/` of the other slice declares, see
  [Layers behind a barrel](#layers-behind-a-barrel).

In the `src/lib/` of a library there is no API, and one slice may build on
another; only two slices that import each other are reported. The
[package README](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/eslint/no-cross-slice-import/README.md)
lists every case.

### Layers behind a barrel

`boundaries/dependencies` judges the file that an import names. For a workspace
package that is its `src/index.ts`, which is in no layer, so the import passes.
The `boundaries` config also enables `local/barrel-layers`, which follows each
name through the barrels to the file that declares it, and applies the same
layer rules there. The API of a slice, `<slice>/api/index.ts`, is such a barrel
too. If you change the `policies` of `boundaries/dependencies`,
give `local/barrel-layers` the same list. The
[package README](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/eslint/barrel-layers/README.md)
says which imports it follows.

### App-wide services from npm

The `boundaries` config enables `local/layer-packages`. It reports an app-wide
service of an npm package in a layer where it does not belong:

| Import                                                                                                        | Allowed in                                  |
| ------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| `Router`, `Location`, `Title`, `Meta`, `SwUpdate`, `SwPush`, `TranslocoService` and the `translate` functions | `feature/`, `domain-logic/`                 |
| `ActivatedRoute`, `FastifyRequest`, `FastifyReply`                                                            | `feature/`                                  |
| `Actions` of NGXS                                                                                             | `feature/`, `domain-logic/`, `data-access/` |
| `Store`, `Select`, `select`, `dispatch`, `createSelectMap`, `createDispatchMap` of NGXS                       | `*.state.service.ts` files, in any folder   |

Your own `no-restricted-imports` does not turn it off, because it is a rule of
its own. The [package README](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/eslint/layer-packages/README.md)
shows how to change the list with the `packages` option.

### Barrels

The `boundaries` config enables `meaningful-barrel/meaningful-barrel` from
[`@lint-suite/eslint-meaningful-barrel`](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/meaningful-barrel#readme).
It reports an `index.ts` that hides nothing: one that re-exports a single file, or
one that uses `export *`. Import the files directly and delete the barrel, or name
the exports of two or more files. The root barrel of a project, such as
`libs/orders/src/index.ts`, is always allowed, and so is a barrel that a
`package.json` or a tsconfig `paths` alias names. The API of a slice,
`<slice>/api/index.ts`, is allowed too, see [Feature slices](#feature-slices).
The rule has no options and no autofix.

### The outside world stays in `data-access/`

The `boundaries` config also limits what a file in a layer folder below `src/`
may reach. Tests, stories, stubs, mocks and test folders below `src/` are
exempt.

- In `feature/`, `domain-logic/`, `ui/`, `utils/` and `common/`: no import of
  `HttpClient`, `HttpBackend` or `httpResource`, none of `node:fs`, `node:http`,
  `node:https` or `node:sqlite`, and no global `fetch`. Type imports are fine.
- In `feature/`, `domain-logic/`, `ui/` and `data-access/`, and in the folders
  below them: no `process.env`, except in `*.schema.ts` and `*.config.*` files.
  This includes `process.env.NODE_ENV`, a write such as
  `process.env.TZ = 'UTC'`, and `import { env } from 'node:process'`.

A `config/` or `configs/` folder below `src/` may do all of this. The name of the
project folder does not count: `libs/testing/src/ui/` and `libs/config/src/ui/`
are checked.

The first rule also checks a lone `src/utils/` or `src/common/` in a project
without other layer folders. The second does not, because a plain library has
such folders too.

The preset registers the plugin `@typescript-eslint` for these files. If you use
`boundaries` without `recommended` and register another copy of that plugin,
ESLint stops with "Cannot redefine plugin". Install one version of
`typescript-eslint`.

The rules are `@typescript-eslint/no-restricted-imports`,
`no-restricted-globals` and `no-restricted-properties`. ESLint replaces options
rather than merging them: if you set one of them yourself, your list is the only
one that counts for those files. `angular` sets the last two again and `fastify`
the last one; both repeat these entries, so add them after `recommended` or
`boundaries`, never before. In a layer folder of an Angular project,
`window.fetch()` gets two reports, one for `window` and one for `fetch`. The
other browser globals of `angular` work the same way there:
`window.matchMedia()` gets two reports and `globalThis.matchMedia()` one,
because the setting that finds `fetch` as a member applies to the whole list.

In `utils/`, `local/util-purity` of `typescript` reports `fetch`, `process`,
`node:fs`, `node:http` and `node:https` too, so with `recommended` such a line
gets two reports. `boundaries` keeps its own entries, because you can use it
without `typescript`. One fix removes both.

### Structure of an Angular app

The `angular` config checks where the parts of an app belong:

- A `*.routes.ts` file with an Angular route table holds no other top-level
  function. A function that returns `Routes` or `Route[]` is fine. The rule does
  not see a table typed through `import * as router`, a function in
  `export default`, or a function wrapped in `as` or `satisfies`.
- `developmentMode` of NGXS and `disabled` of its devtools plugin are not a
  literal or an environment value. Any other value passes, because it may come
  from `isDevMode()`.
- In `src/app/`, up to three folders deep: no import from the barrel of
  `src/app/` or of `src/app/feature/`. This check skips other barrels, also a
  `feature/` barrel inside a slice. `meaningful-barrel` of `boundaries` checks
  those, see [Barrels](#barrels).
- In `src/app/`: no `process.env`, except in `*.schema.ts` and `config/`. The
  import of `env` from `node:process` is reported in layer folders only.

All of this applies below `src/` only, and not to tests and stories.

### Components, signals and DOM lookups

The `angular` config enables three rules that need no type information:

- `local/component-folder`: a component with a template or style file has a
  folder of its own, with the name of its file. One that is alone in its layer
  folder may stay there, unless you set `requireFolder: true`. Only a file with
  the name of the component file counts, not a style file that several share.
  [README](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/eslint/component-folder/README.md)
- `local/no-public-writable-signal`: a service keeps its writable signals and
  resources private and gives out `asReadonly()`.
  [README](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/eslint/no-public-writable-signal/README.md)
- `local/no-component-tag-query`: no `querySelector`, `closest` and the like with
  the tag of another component.
  [README](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/eslint/no-component-tag-query/README.md)

### Unused Angular instance fields

The `angular` config enables `lint-suite-angular/no-unused-angular-fields`.
Project analysis is the default and recognizes reads from other TypeScript
files and Angular templates. It requires parser services with type information:

```js
{
  files: ['**/*.ts'],
  languageOptions: {
    parserOptions: {
      projectService: true,
      tsconfigRootDir: import.meta.dirname
    }
  },
  rules: {
    'lint-suite-angular/no-unused-angular-fields': [
      'error',
      {
        analysis: 'project',
        allowEffectFields: true
      }
    ]
  }
}
```

- In an editor session the index is updated incrementally: a save re-indexes
  only the saved file and the files whose resolutions depended on it. The
  saved file's own templates, and the templates of every component in its
  folder, are re-read on every lint; edits to templates in other folders are
  picked up on a throttled schedule (at most every 100× the duration of the
  last check), so a cross-folder template edit can take a moment to show up
  in another file's diagnostics. A `templateUrl` file that does not exist
  yet is remembered as missing and read on the same schedule once it does.
- `analysis` defaults to `'project'`. Set `analysis: 'local'` to check only
  the class, component template, and host expressions without type information.
  Project mode excludes spec-file reads. A
  file it cannot index exactly (a template that does not parse, metadata it
  cannot evaluate, a read it cannot type) falls back to name matching for
  that file only: every member whose name that file mentions counts as read.
  Set `LINT_SUITE_DEBUG=1` to print which files fell back and why, for
  example `LINT_SUITE_DEBUG=1 eslint --no-cache src/app/some.component.ts`.
- A file with an import that resolves to no module (its file does not exist
  yet, or is still empty) reads through untyped values, so every candidate
  member it mentions counts as read, and it is re-indexed on every Program
  until the import resolves. The project service of typescript-eslint never
  retries a resolution that failed, so in an editor this lasts until the
  importing file is edited or ESLint restarts.
- `allowEffectFields` defaults to `false`. When enabled, fields holding
  auto-cleaned Angular `effect()` calls are allowed; effects configured with
  `manualCleanup: true` must still be read.
- `allowRxjsInteropFields` defaults to `false`. When enabled, unread fields
  holding `@angular/core/rxjs-interop` calls (`toSignal`, `toObservable`,
  `outputToObservable`, `rxResource`) are allowed.
- Inputs, outputs, and queries (`input()`, `model()`, `output()`,
  `viewChild()`, `viewChildren()`, `contentChild()`, `contentChildren()`, and
  the matching `@Input()`, `@Output()`, `@ViewChild()`, `@ViewChildren()`,
  `@ContentChild()`, and `@ContentChildren()` fields) are reported when the
  class, its template, and its host metadata never read them. Parent bindings
  do not count as reads. `outputFromObservable()` fields, `@Output()` fields
  not initialized with `new EventEmitter()`, and inputs of classes that declare
  `ngOnChanges` are always treated as framework-managed.
- Fields typed with `ComponentRef` imported from `@angular/core` are excluded
  from unused-field reports.
- In local mode, non-private members of `abstract` components and directives
  are exempt: subclasses that read them live in other files. Project mode
  resolves those subclass reads and reports the members normally.
- Project analysis is incremental. The index is kept per tsconfig; when an
  editor hands the rule a changed Program after a save, only the saved file and
  the files whose reads depended on it are re-indexed, so feedback stays fast
  in large workspaces. Template references (`#ref`, `#ref="exportAs"`) resolve
  within a standalone component's `imports`; when that scope cannot be
  determined statically (NgModule declarations, `hostDirectives`, spreads),
  every matching component or directive in the Program is a candidate. Extra
  candidates can only add reads. Metadata strings may be constants.

### No unstyled classes

The `angularTemplate` config enables
`lint-suite-angular-template/no-unstyled-classes`, which reports a class name
used in an Angular HTML template that no stylesheet of that component selects.
It reads three sources in the template: the static `class="a b"` attribute
(each token reported at its own column), `[class.name]` bindings, and the
literal class names inside `[class]="..."` expressions and `class="a {{ b }}"`
interpolations. String literals, object-literal keys, array elements, and both
branches of a ternary contribute names; identifiers, calls, pipes, and `+`
concatenations contribute nothing, so a class the rule cannot see is never
reported. `[ngClass]` is deliberately not analysed. `routerLinkActive`,
`animate.enter`, and `animate.leave` are also read as class lists, static or
bound.

Stylesheets come from the component beside the template: `styleUrl`,
`styleUrls`, and inline `styles` read as string or template literals from the
`@Component` metadata, falling back to a sibling `.scss` or `.css` file when
the metadata declares none. A `<link rel="stylesheet" href="...">` in the
template itself is read too, resolved against the template's directory, so a
plain HTML page without a component is judged against the stylesheets it
links; root-relative (`/x.css`) and absolute (`https://...`) links are
skipped. Each stylesheet is parsed with `postcss-scss`, so
`&__element`, `&--modifier`, `&.other`, `& > .child`, `.wrapper &`, and rules
nested inside `@media` all resolve against their parent selector, and a
selector list such as `.a, .b { &__x {} }` yields both `.a__x` and `.b__x`.
`@use`, `@import`, and `@forward` are followed to their partials
(`_name.scss`, `name/index.scss`, `name/_index.scss`). A selector built with
interpolation (`.icon-#{$size}`) becomes a pattern, so `icon-lg` counts as
styled and bare `icon` does not.

A class that none of these stylesheets selects is looked up in the styles of
every component in the folder whose `templateUrl` names the template, whatever
the file of that component is called, and in the global styles of the Angular
build. The rule reads `styles` and `includePaths` from the
targets in `project.json`, `package.json`, `angular.json`, and `nx.json`. An app
knows its own global styles. A library, or a project without `styles`, knows
those of every project in the workspace. The
[README of the rule](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/eslint/no-unstyled-classes/README.md#global-styles-of-the-build)
has the details and the limits.

```js
{
  files: ['**/*.html'],
  rules: {
    'lint-suite-angular-template/no-unstyled-classes': [
      'error',
      {
        ignoreClassPatterns: ['^(js|qa|mat|cdk|mdc)-', '^u-'],
        globalStyles: ['src/styles.scss']
      }
    ]
  }
}
```

- `ignoreClassPatterns` defaults to `['^(js|qa|mat|cdk|mdc)-']`. Each entry is
  compiled with `new RegExp(pattern, 'u')`, and a class matching any of them is
  never reported. A configured list replaces the default one instead of
  extending it.
- `globalStyles` defaults to `[]`. It is for stylesheets that no build names,
  and adds to the styles of the build. Each path is looked up below the project
  folder of the template (the nearest `project.json` or `package.json`), then
  the workspace root, then the ESLint working directory. Every file found is
  merged into the known classes of the template, so a library with its own file
  still knows the classes of the workspace file. A path that does not exist is
  ignored.
- Elements whose tag name contains a dash are skipped: the classes on a child
  component, `ng-container`, or `ng-template` may be styled by that component's
  own `:host(.x)`, which this rule cannot see.
- A template with no stylesheet reports nothing, also when the build has global
  styles. The same holds when the only
  stylesheet found fails to parse: with nothing to compare against, the rule has
  no opinion.

### No modifier without base

The `angularTemplate` config enables
`lint-suite-angular-template/no-modifier-without-base`, which reports a BEM
modifier class on an element that lacks the base class. The base is everything
before the first `--`:

```html
<!-- Reported: `table__row` is missing -->
<tr class="table__row--active"></tr>

<!-- Passes -->
<tr class="table__row table__row--active"></tr>
```

Elements with a class value the rule cannot read, such as
`[class]="classes()"`, and elements whose tag name contains a dash are skipped.

A directive can add the base class to a plain element, as in
`<button appButton class="btn--primary">`. The rule cannot see that, so list
those modifiers in `ignoreClassPatterns`:

```js
{
  files: ['**/*.html'],
  rules: {
    'lint-suite-angular-template/no-modifier-without-base': [
      'error',
      { ignoreClassPatterns: ['^(js|qa|mat|cdk|mdc)-', '^btn--'] }
    ]
  }
}
```

A configured list replaces the default `['^(js|qa|mat|cdk|mdc)-']`. The
[package README](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/eslint/no-modifier-without-base/README.md)
lists every class source the rule reads.

### BEM class pattern

The `angularTemplate` config enables
`lint-suite-angular-template/bem-class-pattern`, which reports a class name that
looks like BEM but does not match `block__element--modifier`:

```html
<!-- Reported: two elements, a single underscore -->
<td class="table__row__cell table_active"></td>

<!-- Passes -->
<td class="table__cell table__cell--active"></td>
```

Any block name is fine. Names without `_` and `--`, such as `mb-sm`, and names
with other characters, such as `md:flex`, are not checked.

Classes of other libraries that use underscores, such as `swiper_button`, are
reported. List them in `ignoreClassPatterns`:

```js
{
  files: ['**/*.html'],
  rules: {
    'lint-suite-angular-template/bem-class-pattern': [
      'error',
      { ignoreClassPatterns: ['^(js|qa|mat|cdk|mdc)-', '^swiper_'] }
    ]
  }
}
```

A configured list replaces the default `['^(js|qa|mat|cdk|mdc)-']`. The
[package README](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/eslint/bem-class-pattern/README.md)
lists every class source the rule reads.

### BEM pattern

The `stylelint` preset enables `lint-suite/bem-pattern` with its default
options. In a component stylesheet, every class and custom property must belong
to the BEM block named after the file: `table.component.scss` may style
`.table`, `.table__row` and `.table--big`, and declare `--table-gap`, but not
`.card`.

If your components have a prefix, such as `.sng-table`, set `prefixes` in an
extra override after the preset's own:

```js
// stylelint.config.mjs
import { stylelint } from 'lint-suite/stylelint';

export default {
  ...stylelint,
  overrides: [
    ...stylelint.overrides,
    {
      files: ['**/*.scss', '**/*.css', '**/*.ts'],
      rules: {
        'lint-suite/bem-pattern': [true, { prefixes: ['sng'] }]
      }
    }
  ]
};
```

This allows `.sng-table` and `--sng-table-gap`; `.table` and `--table-gap` still
pass. The
[package README](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/stylelint/bem-pattern/README.md)
lists the checked files and all options.

### No unused classes

The `stylelint` preset enables `lint-suite/no-unused-classes`, the dual of
`no-unstyled-classes`: it reports a class selector in a component stylesheet that no
template of that component uses, and one in a global stylesheet that nothing in
the workspace names.

Templates are found from the stylesheet. Every `.ts` file beside it is read for
`@Component` metadata whose `styleUrl` or `styleUrls` resolves to the linted
file; each matching component contributes its `templateUrl` file or its inline
`template` literal, and their classes are merged, so a stylesheet shared by two
components is judged against both templates. When no component declares the
stylesheet, a sibling template of the same name (`card.component.scss` →
`card.component.html`) and every `.html` file in the same directory whose
`<link rel="stylesheet" href="...">` resolves to it are used instead, plus
every template anywhere under the working directory whose link resolves to
it (`node_modules`, `dist`, `coverage`, and dot-folders are skipped), so a
plain `styles.css` beside an `index.html` and a shared stylesheet linked from
other folders are both checked.

A stylesheet without a template is checked when it is global: the build settings
of a project in the workspace name it under `styles`, or a stylesheet named there
loads it. A class in it is reported when no `.html`, `.ts`, `.tsx`, `.js` or
`.mjs` file of the workspace names it and no stylesheet of the workspace extends
it. This is a text search, so a class in `classList.add('has-dialog')` counts as
used, and `'button--' + size` keeps every class that starts with `button--`.
Specs, lint configs and files that git ignores do not count. The
[README of the rule](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/stylelint/no-unused-classes/README.md#global-stylesheets)
has the details and the limits. For any other stylesheet without a template, such
as a partial that only component stylesheets load, the rule stays silent.

Selectors resolve through the same parser as the ESLint rule, so `&__element`,
`&--modifier`, `&.other`, `& > .child`, `.wrapper &`, `@media` blocks, and
selector lists all report the resolved name on the rule that declares it: in
`.panel { .inner {} }` only `inner` is checked on the inner rule, never `panel`
twice. A rule that only wraps nested rules, like `.dialog` in
`.dialog { &__name {} }`, emits no selector of its own and is never reported;
`.shell` in `.shell { .inner {} }` still is, because `.shell .inner` reaches
the output. Arguments of `:host(.dark)` and `:host-context(.rtl)` are skipped, and
everything after `::ng-deep`, `/deep/`, or `>>>` is skipped too, because those
classes live in other templates. A selector built with interpolation
(`.icon-#{$size}`) is never reported, and `@extend .base` counts `base` as
used, also with `!optional`.

For a stylesheet with templates, the template side reads the same sources as `no-unstyled-classes` (including
`routerLinkActive`, `animate.enter`, and `animate.leave`, static or bound) plus
`ngClass`, static or bound, `[className]`, `[attr.class]`, and `[classList]`.
It does not skip custom elements: a class on
`<app-child class="foo">` is written by this template, so `.foo` counts as
used. When any template of the stylesheet holds a class source the rule cannot
read — `[class]="classes()"`, `[ngClass]="map"`, a whole token that is
`{{ expr }}`, an unparseable template — the rule reports nothing for that
stylesheet rather than guessing.

```js
// stylelint.config.mjs
import { stylelint } from 'lint-suite/stylelint';

export default {
  ...stylelint,
  overrides: [
    ...stylelint.overrides,
    {
      files: ['**/*.scss', '**/*.css'],
      rules: {
        'lint-suite/no-unused-classes': [true, { ignoreClassPatterns: ['^(js|qa|mat|cdk|mdc)-', '^u-'] }]
      }
    }
  ]
};
```

- `ignoreClassPatterns` defaults to `['^(js|qa|mat|cdk|mdc)-']`. Each entry is
  compiled with `new RegExp(pattern, 'u')`, and a class matching any of them is
  never reported. A configured list replaces the default one instead of
  extending it, so keep the default pattern in it. When a global stylesheet
  styles classes that a library sets, add them, as in `^swiper-`. A value that is
  no list, or an entry that does not compile, gives Stylelint's invalid-option
  warning.

### Colors

The `stylelint` preset reports a color that is written out in a declaration: a
name (`red`), a hex value (`#fff`) or a color function (`rgb()`, `hsl()`,
`hwb()`, `lab()`, `lch()`, `oklab()`, `oklch()` and `color()`). Use a custom
property instead:

```scss
.card {
  color: #18211f; // reported
  color: var(--app-color-text); // passes
}
```

`transparent`, `currentcolor`, `color-mix()` and `light-dark()` pass, as long as
the colors inside them are custom properties. Write
`color-mix(in srgb, var(--app-color-text) 50%, transparent)` instead of
`rgb(from var(--app-color-text) r g b / 50%)`.

Files that define the colors are not checked. Their name is, or ends after a `-`
or `.` in, `token`, `theme`, `color` or `palette`, also in the plural. Examples
are `_tokens.scss`, `theme.css` and `dark-theme.scss`. `theme.component.scss` is
a component, so it is checked.

If your colors are in another file, turn the three rules off for it after the
preset's own overrides:

```js
// stylelint.config.mjs
import { stylelint } from 'lint-suite/stylelint';

export default {
  ...stylelint,
  overrides: [
    ...stylelint.overrides,
    {
      files: ['src/styles/brand.scss'],
      rules: { 'color-named': null, 'color-no-hex': null, 'function-disallowed-list': null }
    }
  ]
};
```

Known limits:

- A color in the argument of a mixin, such as `@include badge(#fff)`, is not
  reported.
- Only the file name decides. A component without `.component` in its name, such
  as `color-palette.scss`, counts as a file that defines colors.
- A color name is reported wherever it stands, also as a key in
  `map.get($palette, red)`, and so is a Sass function of your own called
  `color()`. Quote the key, or call the function through its module, as in
  `theme.color(primary)`.
- Stylelint does not merge the lists of `function-disallowed-list`. If you set
  this rule in a later override, or in a config with `extends`, your list
  replaces the color functions, so repeat them in it. In a config that spreads
  the preset, as above, a list in the top-level `rules` has no effect.

### Disable comments

The `stylelint` preset reports a `stylelint-disable` comment that:

- names no rule (`reportUnscopedDisables`),
- gives no reason after `--` (`reportDescriptionlessDisables`),
- hides no problem (`reportNeedlessDisables`).

This one passes:

```scss
.logo {
  /* stylelint-disable-next-line color-no-hex -- the brand sets this color */
  color: #ff5a00;
}
```

Set one of the three to `false` in your config to turn it off.

### Explicit accessibility

The `typescript` preset enables `local/explicit-accessibility`, which reports
class members (fields, methods, accessors, abstract members, and constructor
parameter properties) without an explicit `public`, `private`, or `protected`
modifier. `#private` members are ignored: TypeScript forbids a modifier there.

```js
{
  rules: {
    'local/explicit-accessibility': [
      'error',
      { defaultAccessibility: 'private' }
    ]
  }
}
```

- `defaultAccessibility` defaults to `public` and drives `eslint --fix`; the
  IDE offers the other two levels as suggestions.
- `defaultAccessibility: 'none'` reports without an auto-fix and offers all
  three levels as suggestions.
- Constructors are always fixed to `public`. A private constructor breaks
  `new` and dependency injection.
- The fix does not default to `private` because members implementing an
  interface or read by an Angular template must stay non-private, and the
  rule cannot see either.

### Readonly type properties

The `typescript` preset enables `local/readonly-type-properties`, which
reports primitive-typed properties in `type` aliases, interfaces, and
inline object types that are not marked `readonly`, and suggests adding
the modifier. It is a suggestion, not an `eslint --fix` autofix, because
the rule cannot see assignments in other files and a forced `readonly`
would break them (TS2540). A property is primitive-typed when its annotation is
`string`, `number`, `boolean`, `bigint`, `symbol`, `null`, `undefined`, a
literal or template-literal type, or a union/intersection of those.

```ts
// Before
type User = { name: string; roles: string[]; profile: Profile };

// After applying the suggestion
type User = { readonly name: string; roles: string[]; profile: Profile };
```

- Arrays, object types, type references (including string-union aliases
  like `Status`), functions, and tuples are left untouched because the
  rule is syntactic and does not resolve types.
- The same rule reports `readonly T[]` and `ReadonlyArray<T>` and suggests
  `T[]`: the property reference is readonly, the array contents stay
  mutable. Also a suggestion, because passing a readonly value to the
  rewritten type fails with TS4104.
- Index signatures, mapped types, and method signatures are out of scope.
- Use `// eslint-disable-next-line local/readonly-type-properties` when a
  property genuinely needs to stay mutable.

### No inline object types

The `typescript` preset enables `local/no-inline-object-types`, which
reports every object type literal that is not the direct body of a
`type NAME = ...` alias: nested properties, array element types, union and
intersection members, generic arguments such as `Readonly<{...}>`, function
parameter and return types, `satisfies` targets, interface and class
members, and members of a `declare module` block. It is not auto-fixable:
extracting an inline object type requires choosing a name.

```ts
// Before
const describe = (field: { readonly name: string }): { readonly label: string } => ...

// After
type Field = { readonly name: string };
type FieldSummary = { readonly label: string };
const describe = (field: Field): FieldSummary => ...
```

- The direct body of a `type X = {...}` alias is the only allowed position.
- Mapped types (`{ [K in Keys]: T }`) are a different node and stay valid.

### One-line guard

The `typescript` preset enables `local/one-line-guard` (with
`maxLineLength` set to the preset print width, 135), which reports an
`if` statement whose braced body is a lone `return`, `throw`, `continue`,
or `break` when the whole statement would fit on one line. It is
auto-fixable: the fix drops the braces and joins the guard onto the `if`
line.

```ts
// Before
if (!user) {
  return null;
}

// After
if (!user) return null;
```

- Only a block body containing exactly one `return`, `throw`, `continue`,
  or `break` statement is considered a guard; any other body is left
  alone.
- The rule bails out (no report, no fix) when the `if` has an `else`,
  the block holds a comment, the condition spans multiple lines, the
  guard statement spans multiple lines, or the collapsed line would
  exceed `maxLineLength`.
- Pass a different width with the rule's options:
  `'local/one-line-guard': ['error', { maxLineLength: 80 }]`.
- Complements `curly: multi-line`: that rule tolerates a brace-less
  single-line guard once it exists, while `local/one-line-guard` is what
  collapses a braced guard down to one line in the first place.

### Statement shape rules

The `typescript` preset enables a family of small syntactic rules that make
control flow and data shape visible by reading the code's outline. None of
them reads other source files, and each takes microseconds per file. Only
`local/no-call-in-condition` and `local/call-result-name` use type information,
when the parser has it. Only `local/named-callback`, `local/no-inner-function` and
`local/call-result-name` look at the disk: when they find something to report,
they look up the workspace folder of the file. Where a fix needs a name, most of
the rules offer an IDE suggestion with a placeholder name instead of an auto-fix.
`local/no-inline-return-object` also has an auto-fix, for functions that declare
their return type.

| Rule                            | Reports                                                                                                                                                                                                                                                                                                                                                                                                      | Fix                                                |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| `local/no-call-in-condition`    | A function call inside an `if` condition, or inside a boolean `const` that an `if` tests. Zero-argument `this.x()` calls (Angular signal reads) and type-predicate calls are exempt; predicates are found through scope in the same file, or through the type checker when a program is available. Option `allowPredicates` (regex sources, default `['^(is\|has)[A-Z]']`) applies when there is no program. | Suggestion: hoist to a `const`                     |
| `local/max-condition-operands`  | An `if` condition with more than `max` (default 3) operands joined by `&&` / `\|\|`.                                                                                                                                                                                                                                                                                                                         | none                                               |
| `local/no-grouped-condition`    | A parenthesised group with a different operator inside an `if` condition or a boolean `const` (`a && (b \|\| c)`).                                                                                                                                                                                                                                                                                           | Suggestion: hoist the group                        |
| `local/ternary-branch-shape`    | A ternary branch that is not a name, literal, template literal, or plain member access.                                                                                                                                                                                                                                                                                                                      | none                                               |
| `local/chain-receiver-name`     | A member chain starting on an inline expression: `(a ?? b).x`, `{...}.x`, `[...].x`, `(await p).x`.                                                                                                                                                                                                                                                                                                          | Suggestion: name the receiver                      |
| `local/call-result-name`        | A property read from a function call, `getData().name`, and every use of `inject()` without a name, see [Call results without a name](#call-results-without-a-name).                                                                                                                                                                                                                                         | none                                               |
| `local/chain-fits-line`         | A chain of two or more calls whose `.method(` parts sit on different lines. A multi-line callback argument does not count.                                                                                                                                                                                                                                                                                   | none                                               |
| `local/arrow-fits-line`         | An expression-bodied arrow whose body wraps onto more lines.                                                                                                                                                                                                                                                                                                                                                 | Fix: block body with `return`                      |
| `local/no-nested-object-value`  | A property value that is a non-empty object literal, an array holding object literals, a ternary, or a call chain. Decorator arguments (`@Component({...})`) and files matching `configFiles` (default `**/*.config.*`, `**/eslint.config.*`, `**/*.schema.ts`) are exempt.                                                                                                                                  | Suggestion: hoist to a `const`                     |
| `local/named-callback`          | A function passed directly as an argument whose body has more than one statement, see [Long callbacks](#long-callbacks).                                                                                                                                                                                                                                                                                     | none                                               |
| `local/no-spread-expression`    | `...(expr)` where the argument is not a name or member access.                                                                                                                                                                                                                                                                                                                                               | Suggestion: hoist to a `const`                     |
| `local/no-inline-return-object` | `return {...}` and `=> ({...})`.                                                                                                                                                                                                                                                                                                                                                                             | Autofix with a return type, otherwise a suggestion |
| `local/no-inner-function`       | A named function inside another function that can stand outside, see [Functions inside functions](#functions-inside-functions).                                                                                                                                                                                                                                                                              | none                                               |

### Project layout rules

Also in the `typescript` preset. These read the file's own path and return no
listeners for files they do not cover, so they cost one regex per file. Only
`local/type-placement` also looks at folders on the disk, when it would report an
`import type` from a relative path: the path can mean the API of a slice.

| Rule                    | Reports                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Options                                                                                                                                                                                                                                                     |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `local/type-placement`  | An exported `type` outside a `common/*.type.ts` or `test/common/*.type.ts` file; a runtime value (`const`, `let`, `function`, `class`, `enum`) in a `*.type.ts` file, exported or not; a non-`const` export from a `*.const.ts` file; an `import type` from a relative or internal path that is neither a `*.type.ts` / `*.schema.ts` file nor a `common` barrel (`../common`, `./common/index.ts`, `@shared/common`) nor, by a relative path, the API of a slice (`../../users/api`). `.spec.ts`, `.stub.ts`, `.schema.ts` (an inferred type lives beside its schema), `.d.ts`, and fixtures are exempt; in `state.type.ts` (any prefix) only runtime values are reported; a `.spec.util.ts` file is not, so an exported type in one is reported. Does not resolve imports.                  | `internalPatterns`: regex sources for alias prefixes that must resolve to a `*.type.ts` file. Default empty: a workspace alias (`@shared/common`) resolves to a library entry point, and module boundaries forbid deep imports, so alias type imports pass. |
| `local/util-purity`     | A file below `utils/` not named `*.util.ts` (except `index.ts` and files in `utils/**/common/`). Inside `utils/` folders and `*.util.ts` files (excluding paths under `test/` or `testing/`): imports of `node:fs`, `child_process`, `os`, `process`, `http`, `net`, `worker_threads`; a module-level `let`; a module-level `new WeakMap/WeakSet`, or a `new Map/Set` that the file changes, exports without a readonly type or passes on; `process.*`, `globalThis`, `window`, `document`, `localStorage`, `sessionStorage`, `console`, `navigator`, `location`, `history`, `CSS`, `MutationObserver`, `ResizeObserver`, `IntersectionObserver`; `Date.now`, `Math.random`, `performance.now`, `crypto.randomUUID`; `setTimeout`, `setInterval`, `fetch`, `matchMedia`, `inject`, `require`. | `bannedModules`                                                                                                                                                                                                                                             |
| `local/test-file-shape` | A file named `*.spec-support.ts`, `*.spec-helper.ts`, `*.test-utils.ts`, `*-fixture.ts`, or under `__mocks__/` / `helpers/` / `common/stubs/`; a `.stub.ts` outside `test/stubs/`, a `.mock.ts` outside `test/mocks/`, a `.spec.util.ts` outside `test/utils/`, or any `fixtures/` directory outside `test/fixtures/` (a dedicated `testing/` library is exempt from all of these); a `test/stubs/*.stub.ts` export not named `UPPER_SNAKE_STUB` or without a type annotation; a `test/mocks/*.mock.ts` export that is not a camelCase `...Mock` function with an explicit return type.                                                                                                                                                                                                       | none                                                                                                                                                                                                                                                        |

### File kind placement

The `boundaries` preset enables `local/file-kind-placement`. It reads the kind
from the file name and compares it with the closest layer folder in the path:
`data-access/order.guard.ts` is reported, `feature/order.guard.ts` passes. A
file outside the layer folders and a test file are not checked.

Change the folders of a kind, or turn a kind off with an empty list:

```js
{
  files: ['**/*.ts'],
  rules: {
    'local/file-kind-placement': ['error', { kinds: { handler: ['domain-logic'], redirect: [] } }]
  }
}
```

The [package README](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/eslint/file-kind-placement/README.md)
lists the default folders of each kind.

A file in no layer folder escapes the import rules of the layers. Set
`filesWithoutLayer` to report such files. The list names the places that need no
layer. The API of a slice, `<slice>/api/index.ts`, needs no entry:

```js
{
  files: ['**/*.ts'],
  rules: {
    'local/file-kind-placement': ['error', { filesWithoutLayer: ['**/src/main*.ts', '**/src/app/*.ts', '**/shell/**'] }]
  }
}
```

### Specs beside modules

The `vitest` preset enables `local/spec-beside-module` for `.ts` files below a
`src/` folder. It reports a file without a `<module>.spec.ts` or a
`<module>.<part>.spec.ts` in the same folder. Which files need a spec depends on
the layer:

- In `domain-logic/` and `utils/`: every file with a class or a function.
- In `feature/`, `ui/` and `data-access/`, and outside the layer folders: only a
  file that also decides something, with an `if`, a ternary, a `switch`, a loop,
  a `try`, `&&`, `||` or `??`.

Test code, entry files such as `index.ts` and `main.ts`, and files such as
`*.type.ts`, `*.const.ts` and `*.routes.ts` need no spec.

When a spec in another folder covers a file, list the file under `ignore`. The
globs start at the workspace root:

```js
{
  files: ['**/src/**/*.ts'],
  rules: {
    'local/spec-beside-module': ['error', { ignore: ['libs/orders/src/order.ts', 'libs/legacy/**'] }]
  }
}
```

To turn the rule off, set `'local/spec-beside-module': 'off'`. The
[package README](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/eslint/spec-beside-module/README.md)
lists every exception.

### Long callbacks

The `typescript` preset enables `local/named-callback`. It reports a function that
is passed directly as an argument and has more than one statement in its body.
Move it to a named function above the call:

```ts
// Before
orders.forEach((order) => {
  validate(order);
  store.save(order);
});

// After
const saveOrder = (order: Order): void => {
  validate(order);
  store.save(order);
};

orders.forEach(saveOrder);
```

The rule is off in test code, such as `*.spec.ts`, `*.stories.ts` and files below
`test/`. `ignoreCallees` names the functions that take a long callback. Your list
replaces the default, so repeat the names that you want to keep. Leave out your
test files here, or this block turns the rule on for them:

```js
{
  files: ['**/*.ts'],
  ignores: [
    '**/*.{spec,test,e2e,e2e-spec,bench,suite,stories,story,stub,mock}.*',
    '**/{test,tests,testing,e2e,*-e2e,__tests__,__mocks__,fixtures,stubs,mocks}/**'
  ],
  rules: {
    'local/named-callback': ['error', { ignoreCallees: ['computed', 'effect', 'Promise', 'transaction'] }]
  }
}
```

To turn the rule off, set `'local/named-callback': 'off'`. The
[package README](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/eslint/named-callback/README.md)
lists the default names.

### Functions inside functions

The `typescript` preset enables `local/no-inner-function`. It reports a named
function inside another function that can stand outside. There its parameters say
what it needs, and you can test it alone. Pass the outer values as arguments:

```ts
// Before
const total = (prices: number[], rate: number): number[] => {
  const withTax = (price: number): number => price * (1 + rate);

  return prices.map((price) => withTax(price));
};

// After
const withTax = (price: number, rate: number): number => price * (1 + rate);

const total = (prices: number[], rate: number): number[] => {
  return prices.map((price) => withTax(price, rate));
};
```

A function that uses `this` or a variable that changes may stay, and so may a
callback that you pass on by its name and that uses outer values. A function that
uses nothing from around it moves out, unless it has a property of its own, such
as `handler.calls`.

The rule is off in test code, such as `*.spec.ts`, `*.stories.ts` and files below
`test/`. It has no options. To turn it off, set `'local/no-inner-function': 'off'`.
The [package README](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/eslint/no-inner-function/README.md)
lists every case and the known limits.

### Call results without a name

The `typescript` preset enables `local/call-result-name`. It reports a property
that is read directly from a function call. Give the result a name first. Then the
reader sees what the call returns, and a second property needs no second call:

```ts
// Before
const name = getData().name;
const title = find(id)?.title;

// After
const { name } = getData();
const found = find(id);
const title = found?.title;
```

After `inject()`, a method call is reported too. Keep the service in a field or
constant of its own:

```ts
// Before
public readonly isOnline = inject(Device).isOnline;

// After
private readonly device = inject(Device);
public readonly isOnline = this.device.isOnline;
```

In components and directives, `angular` then wants this order: all `inject()`
fields, then inputs, outputs and models, then the fields that read from an
injected one. In services too, all `inject()` fields come first.

Method calls on other functions, such as `getItems().map(...)`, stay allowed. So
does a call in the test of a loop, because a name before the loop would read the
value only once.

Reading an Angular signal, `user().name`, is allowed. What the rule can tell apart
depends on the linter:

- ESLint knows a signal by its type. It does not know a signal that you pass on as
  a plain function, `() => User`, or the signals of another library.
- Oxlint has no types here, so it does not report a call without arguments:
  `getData().name` passes. It reports calls with arguments and everything after
  `inject()`.

`oxlintOverlap` and `eslint-missing` of `@lint-suite/oxlint-config` turn the rule off
in ESLint, so then nothing finds `getData().name`. To let ESLint run the rule
instead, turn it off in your Oxlint config and use `oxlintOverlap`:

```ts
// oxlint.config.ts
import { defineLintSuiteConfig, recommended } from '@lint-suite/oxlint-config';

export default defineLintSuiteConfig(recommended, {
  overrides: [{ files: ['**/*.{ts,tsx,cts,mts}'], rules: { 'local/call-result-name': 'off' } }]
});
```

The rule is off in test code, such as `*.spec.ts`, `*.stories.ts` and files below
`test/`. It has no options and no auto-fix. To turn it off, set
`'local/call-result-name': 'off'`. The
[package README](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/eslint/call-result-name/README.md)
lists every case and the known limits.

### No commented-out code

Three presets report a comment that holds code:

- `typescript`: `local/no-commented-out-code` for `//` and `/* */` comments.
- `angularTemplate`: `lint-suite-angular-template/no-commented-out-code` for
  HTML comments that hold tags or a control flow block.
- `stylelint`: `lint-suite/no-commented-out-code` for CSS and SCSS comments, and
  for a stylesheet that holds only comments.

A commented-out test gets a second report from `vitest/no-commented-out-tests`
when you also use `vitest`. That preset works without `typescript`, so it keeps
its rule.

Words, lint directives, links, license headers and JSDoc or SassDoc comments
pass. The rules have no options. The
[ESLint package README](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/eslint/no-commented-out-code/README.md)
and the
[Stylelint package README](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/stylelint/no-commented-out-code/README.md)
list what counts as code.

### No action in `it`

`local/no-action-in-it` reports an action directly inside an `it` or `test`
block, so that the block only asserts. The `typescript` preset registers the
rule, but no preset enables it: it fits only a code base that acts in
`beforeEach` or in the `describe` block. To enable it:

```js
{
  files: ['**/*.spec.ts'],
  rules: {
    'local/no-action-in-it': 'error'
  }
}
```

The [package README](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/eslint/no-action-in-it/README.md)
lists what counts as an action and both options.

### No unused exports

The `typescript` preset enables `local/no-unused-exports`, which reports an
export (values and types) that no other file in the TypeScript program
imports, and a module that exports names but is never imported at all.

- Source of truth is the program typescript-eslint already built for the
  type-aware rules, plus the files of a `tsconfig.spec.json` in the same folder
  that this program leaves out. The disk is otherwise only
  asked about a specifier the checker cannot resolve, because the project
  service of typescript-eslint never retries a failed resolution; such a file
  is re-read on every Program until the specifier resolves.
- Per file the rule walks top-level statements, plus every node of a file
  whose text contains `import(`, and caches the result
  on the `ts.SourceFile` object; the project-wide usage map is cached per
  `ts.Program`, and an edit that only touches a few files patches that map
  in place instead of rebuilding it. The patch is scoped per project
  (`tsconfig`): programs from different projects never share an aggregate,
  even when ESLint alternates between them in the same process. Editing one
  file re-walks that file and rebuilds the map once. At 10k files the warm
  cost is map lookups.
- Re-exports are followed: `export { x } from`, `export * from`, and
  `export * as ns from` count usage at the file that declares `x`, so a
  barrel does not hide a dead export. `import * as ns`, default imports,
  and dynamic `import('./x')` anywhere in the file (a lazy route's
  `loadComponent: () => import('./x')` included) count every export of the
  target as used.
- Files matching `entryPoints` are never reported (default `**/main.ts`,
  `**/main.*.ts`, `**/public-api.ts`, `**/src/index.ts`, `**/*.config.ts`,
  `**/*.config.mts`, `**/*.config.cts`, `**/*.spec.ts`, `**/*.spec.util.ts`,
  `**/*.stub.ts`, `**/*.mock.ts`, `**/*.d.ts`, `**/*.stories.ts`,
  `**/environment*.ts`). Neither are the files that `exports`, `main`,
  `module` or `types` of the nearest `package.json` name, such as
  `"./utils/*.ts": "./src/utils/*.ts"`, the `index.ts` in the root folder of a
  project, and an `index.ts` that a tsconfig `paths` alias names. Every other
  `index.ts` is an inner barrel and is checked.
  Files with `export =` or a `declare module` block are skipped.
- Names an entry point re-exports (`export { x } from`, `export * from`)
  are public API and never reported: an Nx library's `src/index.ts` protects
  the exports other projects consume, even though those projects sit
  outside the library's own TypeScript program.
- The project is the linted file's tsconfig program and the
  `tsconfig.spec.json` beside it, so an export that only a spec or its stub
  imports is in use. An export used only from another file outside that program
  reports as unused.

## Examples

These five valid and five invalid TypeScript examples illustrate individual custom rules enabled by the `typescript` preset. Each example is judged by the named rule only; it is not a complete file guaranteed to pass every rule in the suite. Values such as `items`, `name`, and `enabled` represent existing application variables.

### Valid examples

#### 1. Name an object type before using it

`local/no-inline-object-types` allows a named type alias used in a parameter annotation.

```ts
type User = { name: string };

function greet(user: User): string {
  return user.name;
}
```

#### 2. Name a returned object

`local/no-inline-return-object` allows returning an identifier instead of an inline object literal.

```ts
function createUser() {
  const user = { name: 'Ada' };
  return user;
}
```

#### 3. Extract a nested object value

`local/no-nested-object-value` allows an identifier as an object property value.

```ts
const address = { city: 'London' };
const user = { name: 'Ada', address };
```

#### 4. Name a spread operand

`local/no-spread-expression` allows spreading a named array.

```ts
const copy = [...items];
```

#### 5. Mark a primitive type property readonly

`local/readonly-type-properties` accepts readonly primitive properties in type aliases.

```ts
type Settings = { readonly enabled: boolean };
```

### Invalid examples

#### 1. Put an object type directly in a parameter annotation

`local/no-inline-object-types` reports the inline type. Extract the `User` type shown above.

```ts
function greet(user: { name: string }): string {
  return user.name;
}
```

#### 2. Return an object literal directly

`local/no-inline-return-object` reports the returned literal. Assign it to a named constant first.

```ts
function createUser() {
  return { name: 'Ada' };
}
```

#### 3. Nest an object literal inside another object

`local/no-nested-object-value` reports the inline `address` value. Declare it separately.

```ts
const user = { name: 'Ada', address: { city: 'London' } };
```

#### 4. Spread the result of a call directly

`local/no-spread-expression` reports the inline call used as a spread operand. Assign the filtered array to a named constant before spreading it.

```ts
const copy = [...items.filter(isVisible)];
```

#### 5. Leave a primitive type property mutable

`local/readonly-type-properties` reports the missing `readonly` modifier.

```ts
type Settings = { enabled: boolean };
```

For more valid and invalid code examples, configuration options, and rule-specific exceptions, see the [standalone package catalog](https://github.com/F0rty-Tw0/lint-suite#standalone-custom-rules).

## Stylelint and Prettier presets

These are standalone configs exported as subpaths — they are not part of the `recommended` ESLint array.

```js
// stylelint.config.mjs
import { stylelint } from 'lint-suite/stylelint';

export default stylelint;
```

```js
// prettier.config.mjs
import { prettier } from 'lint-suite/prettier';

export default prettier;
```

The Prettier preset is published with `prettier` as a peer dependency. The Stylelint preset requires `stylelint` and the referenced shared configs/plugins, which ship as dependencies of this package.

### Inline component styles

The Stylelint preset also checks the inline `styles` of Angular components, with
the same rules as stylesheets, except `lint-suite/no-unused-classes`. Include
`.ts` files in the command:

```sh
stylelint "src/**/*.{css,scss,ts}"
```

For VS Code, add `typescript` to the languages of the Stylelint extension:

```json
{
  "stylelint.validate": ["css", "scss", "typescript"]
}
```

Styles are read as SCSS, and `--fix` writes back into the string. `styles` can
be one string or an array of strings. These values are skipped:

- A template literal with `${}`, or a variable.
- A quoted string with a backslash, such as `'.a {\n}'`. Use a template literal
  instead.
- A template literal with an escaped CSS quote or punctuation, such as
  `::before { content: "\\"x\\"" }` or `.table\\:hover`, or with a JavaScript
  escape such as `\n`. CSS code points such as `'\\201C'`, escaped backticks and
  `\$` are checked.
- A blank string.

CSS that does not parse gives one `CssSyntaxError`, and the other strings in that
file are not checked until it is fixed.

Known limit: editor quick fixes are not guarded. In a quoted string, a quick fix
that inserts the same quote, for example from `function-url-quotes`, breaks the
string. `--fix` leaves such a string unchanged. A template literal avoids the
problem.

A `/* stylelint-disable */` comment without a matching `stylelint-enable` also
covers the later components in the same file.

### stylelint

- Scoped to `**/*.scss` and `**/*.css` via an `overrides` entry (SCSS is a CSS superset; SCSS-only rules simply don't fire on `.css`)
- A second entry for `**/*.ts` runs the same rules, except `lint-suite/no-unused-classes`, on inline component styles (see [Inline component styles](#inline-component-styles))
- Extends `stylelint-config-standard`, `stylelint-config-standard-scss`, and `stylelint-config-recess-order`
- `selector-class-pattern`: BEM-aware class names with ITCSS-style namespace prefixes (`o-`, `c-`, `u-`, `is-`, `has-`, `js-`, `qa-`, etc.)
- `lint-suite/bem-pattern`: reports selectors and custom properties outside the BEM block named after the file, in `*.component.scss`/`*.component.css` and in stylesheets beside a same-name `.ts` or `.html` file, and in inline component styles; ignores `--mdc`/`--sys` custom properties (see [BEM pattern](#bem-pattern))
- `lint-suite/no-commented-out-code`: reports comments that hold code and stylesheets that hold only comments (see [No commented-out code](#no-commented-out-code))
- `lint-suite/no-unused-classes`: reports a class selector that no template of the component uses, or that nothing in the workspace names when the stylesheet is global (see [No unused classes](#no-unused-classes))
- `color-named`, `color-no-hex`, `function-disallowed-list`: report colors written out as a name, a hex value or a function such as `rgb()`, except in files that define them, such as `_tokens.scss` (see [Colors](#colors))
- `reportDescriptionlessDisables`, `reportNeedlessDisables`, `reportUnscopedDisables`: report a `stylelint-disable` comment without a reason, without a problem to hide or without a rule name (see [Disable comments](#disable-comments))
- `no-descending-specificity`: disabled
- `selector-no-unmatchable`: reports selectors that can never match, such as a pseudo-element inside `:is()`

### prettier (format config)

- `singleQuote: true`, `semi: true`, `tabWidth: 2`, `printWidth: 135`
- `trailingComma: 'none'`, `bracketSpacing: true`, `bracketSameLine: true`, `arrowParens: 'always'`, `endOfLine: 'lf'`
- Overrides: `*.html` → `html` parser, `*.component.html` → `angular` parser

## Rules

Each page lists the rules that one preset turns on, with wrong and right examples. If several presets turn on the same rule, one page has the examples and the others link to it.

- [All rule pages](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/README.md)
- [Stylelint rules](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/stylelint.md)
- [Custom rule packages](#standalone-custom-rules)

## Contributing

See [CONTRIBUTING.md](https://github.com/F0rty-Tw0/lint-suite/blob/master/CONTRIBUTING.md) for contribution guidelines.
See [CHANGELOG.md](./CHANGELOG.md) for version history.
See [RELEASE_NOTES.md](./RELEASE_NOTES.md) for detailed release notes.

## License

MIT
