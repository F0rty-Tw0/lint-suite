# Lint Suite Release Notes

## Unreleased

### Rules for structure that lint did not see

Thirteen more rules and three extended ones. All but one report more in existing
code, at `error`. This is breaking. No rule here needs type information, and the Oxlint
presets run them too.

In `angular`:

- `local/component-folder`: two components with a template or style file in one
  folder, and a component in a folder with another name. Migration: move each
  one to a folder with the name of its file, such as
  `ui/order-card/order-card.component.ts`. A component that is alone in its
  layer folder may stay. Set `requireFolder: true` to ask for the folder there
  too. Only a template or style file with the name of the component file counts,
  so components that just share one style file may stay together.
- `local/no-public-writable-signal`: a public writable signal, or a public
  `ResourceRef`, in a class with `@Service()` or `@Injectable()`. Migration: make
  it private, give out `asReadonly()`, and add a method that changes the value.
- `local/no-component-tag-query`: `querySelector`, `querySelectorAll`, `closest`,
  `matches` and `getElementsByTagName` with a custom element, such as
  `'app-language-menu select'`. Migration: use `viewChild()`, an input or output,
  or a method on a shared service.
- `@angular-eslint/prefer-service-decorator`: `@Injectable({ providedIn: 'root' })`.
  Migration: run `eslint --fix`, which writes `@Service()` and changes the import.
  First change constructor parameters to `inject()`, as `prefer-inject` asks:
  Angular does not compile them with `@Service()` (NG2028), and the fix does not
  check that.
  `@Service()` needs Angular 22; turn the rule off on an older version.
- `@angular-eslint/inject-at-top`: an `inject()` field below another field.
  Migration: move it to the top of the class. There is no auto-fix.
- `no-restricted-syntax` now wants this order in components and directives:
  `inject()`, then inputs, outputs and models, then the other fields. Until now
  inputs stood before `inject()`. If you repeat this entry in your own config,
  copy the new one.
- `@angular-eslint/component-max-inline-declarations`: an inline template or
  inline styles with more than 3 lines, animations with more than 15. Not in
  tests, stories, stubs and mocks. Migration: move them to a file.
- `@angular-eslint/no-forward-ref`: every `forwardRef()`. Migration: declare the
  class before its use, or move it to a file of its own. A form control that
  provides itself needs none: write `useExisting: TextInput`.
- `@angular-eslint/no-pipe-impure`: `pure: false`.
- `@angular-eslint/use-component-view-encapsulation`: `ViewEncapsulation.None`.
- `@angular-eslint/no-queries-metadata-property`: `queries` in the decorator.
  Migration: use `viewChild()` or `contentChild()`.
- `@angular-eslint/consistent-component-styles`: a list with one style.
  Migration: run `eslint --fix`.

The preset `angular` now registers our plugin as `local`, as `typescript` and
`boundaries` already do. Give a plugin of your own another name.

In `boundaries`, and so in `recommended`:

- `local/barrel-layers`: an import that reaches a forbidden layer through a
  barrel, such as a service from `@shop/core` in a `ui/` file. Until now only the
  barrel itself was checked. Migration: pass the value in as an input, or inject
  the service in `feature/`. If you set your own `policies` for
  `boundaries/dependencies`, give this rule the same list.
- `local/layer-packages`: an app-wide service from npm in the wrong layer.
  `Router`, `Location`, `Title`, `Meta`, `SwUpdate`, `SwPush` and
  `TranslocoService` belong in `feature/` and `domain-logic/`; `ActivatedRoute`,
  `FastifyRequest` and `FastifyReply` in `feature/`; `Actions` of NGXS not in
  `ui/`, `utils/` and `common/`. `Store`, `select`, `dispatch` and their helpers
  are imported only in `*.state.service.ts`. Migration: use the service in an
  allowed layer and pass the value on, or change the list of a package with the
  [`packages` option](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/eslint/layer-packages/README.md#options).
- `no-cross-slice-import/no-cross-slice-import` now looks below `src/lib/` too.
  There it reports only two slices that import each other. Migration: move what
  both need to a folder outside both, such as `src/lib/common/`. A file in a
  folder below `src/lib/` is no longer compared with slices directly in `src/`.
- `local/file-kind-placement` has a new option `filesWithoutLayer`. It reports
  files below `src/` that are in no layer folder, except in the places that you
  list. Without the option nothing changes.

A glob in an option of our own rules now reads `*` and `?` inside braces, as in
`**/{main,setup-*}.ts`. Until now such a part matched only a literal star.

### Browser globals outside `src/`

`angular` now bans `window`, `navigator`, `ResizeObserver` and the other browser
globals only in files below a `src/` folder, in ESLint and in Oxlint. Until now
it reported them in every `.ts` file, also in the scripts of a browser extension
beside `src/`, which cannot use `inject(DOCUMENT)`. This only removes reports. If
you turned `no-restricted-globals` off for such a folder, delete that override.

Angular code outside a `src/` folder loses the check. To keep it there, set
`no-restricted-globals` for that folder in your own config, and leave out its
tests, stories, stubs, mocks, test setup, workers, `*.util.ts` and `main.ts`.

### Names for derived types

In `typescript`, and so in `recommended`, `no-restricted-syntax` now reports
`typeof` and `ReturnType` in a type outside a type alias, in ESLint and in Oxlint.
`angular`, `vitest` and `fastify` repeat the entry, so they report it too:

```ts
private timer: ReturnType<typeof setTimeout> | undefined; // reported
const load = vi.fn<typeof fetch>(); // reported
type Timer = ReturnType<typeof setTimeout>; // allowed
type Order = z.infer<typeof orderSchema>; // allowed
```

A member of an object type is reported inside an alias too. `Meta<typeof Button>`
of Storybook is allowed, and so is the operator, as in `typeof value === 'string'`.

This is breaking, and most reports are in tests. Migration:

- Use the exported type when there is one, such as `Mock` of Vitest for
  `ReturnType<typeof vi.fn>`, or the type that your function declares as its
  result.
- Otherwise write a type alias in the file that uses the value. Share it from
  `common/*.type.ts` only when it derives from a global such as `setTimeout`, a
  package, a `*.schema.ts` file or the `common` barrel of another folder:
  `local/type-placement` reports other type imports there. For a constant in the
  same `common/` folder, each file that needs the type writes its own alias. If
  such a file needs only the type, it imports the constant from the `common` barrel.
- A plain alias cannot name the `ReturnType<Fn>` of a type parameter. Let
  TypeScript infer the result instead: `<Args extends unknown[], Result>(fn: (...args: Args) => Result)`.
- A timer needs an alias. Its type is `number` in a browser and `NodeJS.Timeout`
  with the types of Node, so neither name compiles in both.
- If you set `no-restricted-syntax` yourself, add the new entry, which
  `eslint --print-config <file>` shows. In Oxlint the rule is called
  `eslint-js/no-restricted-syntax`, with the same entry.

### Named functions inside functions

`typescript`, and so `recommended`, turns on a new rule at `error`, in ESLint and
in Oxlint: `local/no-inner-function` from `@lint-suite/eslint-no-inner-function`.
This is breaking. It reports a named function inside another function that can
stand outside, where its parameters say what it needs:

```ts
const total = (prices: number[], rate: number): number[] => {
  const withTax = (price: number): number => price * (1 + rate); // reported

  return prices.map((price) => withTax(price));
};
```

A function that uses `this` or a variable that changes is not reported. A callback
that you pass on by its name is reported only when it uses nothing from around it.
Test code is not checked. There is no auto-fix.

Migration:

- Move the function above the outer function, and pass the values that the message
  names as arguments.
- When the function uses a local type, move the type out together with the function.
  When it uses a type parameter from around it, give it a type parameter of its own.
- A pure function can also go to a `*.util.ts` file in `utils/`, with a spec.
- From a `*.routes.ts` file with a route table, move it to a file of its own.
- Run the rule again: when one function has moved, it can report the next one.

Some functions have to stay inside although the rule reports them. Use a disable
comment there:

- A handler that has to be a new function for each call, because
  `addEventListener()` and `removeEventListener()` or a `Set` compare it.
- A function that uses a TypeScript `private` or `protected` member of the class
  around it through another object, a private static member, or a private constructor.
- A function inside a callback that is sent somewhere else as text, such as the one
  of `page.evaluate()` or `executeScript()`.

### Names for call results

`typescript`, and so `recommended`, turns on a new rule at `error`, in ESLint and
in Oxlint: `local/call-result-name` from `@lint-suite/eslint-call-result-name`.
This is breaking. It reports a property that is read directly from a function call,
and everything that is used directly from `inject()`, method calls too:

```ts
const name = getData().name; // reported
const title = find(id)?.title; // reported

private readonly isOnline = inject(Device).isOnline; // reported
private readonly stop = inject(DestroyRef).onDestroy(save); // reported
```

Method calls on other functions, such as `getItems().map(...)`, are not reported,
and neither is a call in the test of a loop. Test code is not checked. There is no
auto-fix.

Reading an Angular signal, `user().name`, is allowed. ESLint knows a signal by its
type. Oxlint has no types here, so it does not report any call without arguments,
except `inject()`: `getData().name` passes there. Only ESLint finds those places.
If you use `oxlintOverlap` or `eslint-missing`, the rule is off in ESLint. To get the
full check, turn it off in an override of your Oxlint config and use `oxlintOverlap`.

Migration:

- Give the result a name, or take it apart: `const { name } = getData();`.
- Keep `inject()` in a field or constant of its own, then read from it:

  ```ts
  private readonly device = inject(Device);
  public readonly id = input(0);
  private readonly isOnline = this.device.isOnline;
  ```

- In components and directives, mind the order of the fields: all `inject()`
  fields, then inputs, outputs and models, then the fields that read from an
  injected one. `isOnline = inject(Device).isOnline` could stand above an input.
  `isOnline = this.device.isOnline` may not, and it may not stand between two
  `inject()` fields. In services too, all `inject()` fields come first.
- A callback such as `(row) => parse(row).id` gets a second statement, so
  `local/named-callback` asks for a name for it too. When it uses nothing from
  around it, `local/no-inner-function` wants it outside the function.
- When the value can change between two reads, call again and give the second
  result a name of its own.
- ESLint does not know a signal that is passed on as a plain function, such as
  `() => User`, or the signals of another library. Give the value a name there,
  or turn the rule off.

### A public API for slices

A feature slice can now show the others a small public API: the file
`api/index.ts` directly in the slice, such as `src/users/api/index.ts`. Until now
every import from another slice was reported. This is part of `boundaries`, and so
of `recommended`, in ESLint and in Oxlint. It applies to slices in `src/` and
`src/app/`; below `src/lib/` nothing changes.

```ts
// src/users/api/index.ts
export type { User } from '../common/user.type';

export { isProUser } from '../domain-logic/is-pro-user';

// src/orders/feature/orders.routes.ts
import { isProUser } from '../../users/api';
```

Two kinds of import are still reported by
`no-cross-slice-import/no-cross-slice-import`, with a new text:

- An import that goes past the API, also one of `../../users`. Migration: export the
  name from `users/api/index.ts` and import it from there.
- An import of an API that closes a circle, such as `orders -> users -> orders`. Type
  imports count. Migration: move what the slices share to a folder that is no slice,
  such as `src/common/`.

These rules report more. This is breaking:

- `no-cross-slice-import/no-cross-slice-import` now checks the folder `api/` of a
  slice. It reports every file there except `index.ts`, tests too. In `api/index.ts`
  it reports everything that does not re-export by name, such as `export *` or a
  `const`, and a name that the slice does not declare itself, such as one from
  `src/shared/` or an npm package. Migration: see below.
- `local/barrel-layers` also follows `import users = require('../../users/api')`.
  Migration: use the name in a layer that may import it.

If a slice already holds code in `api/`:

- Move each file with its tests to the layer folder that fits, such as
  `users/api/find-user.ts` to `users/data-access/find-user.ts`.
- Write a new `api/index.ts` that exports by name what other slices use. When they use
  nothing, leave the folder out.
- In the other slices, import from `../../users/api`, `../../users/api/index` or `../../users/api/index.ts`.
  `../../users/api/index.js` is reported.
- `feature/` may not import a name that `data-access/` declares, also not through
  an API. Export a function from `domain-logic/` for it.
- Let other files import a name from `src/shared/` or an npm package directly, not
  through the API.

These rules report less, because they accept `api/index.ts` of a slice:

- `meaningful-barrel/meaningful-barrel`: it may re-export a single file.
- `local/file-kind-placement` with `filesWithoutLayer`: it needs no entry in the
  list.
- `local/type-placement`: an `import type` from the API of a slice, by a relative
  path, is fine.

### Preset for Fastify servers

The new preset `fastify` checks the production `.ts` files of a server on
Fastify and Pino. It is not part of `recommended`, so nothing changes until you
add it after `recommended`. It reports:

- `local/fetch-needs-signal`, from the new package
  `@lint-suite/eslint-fetch-needs-signal`: a `fetch()` without a `signal`.
- `no-console`: every `console` call, also `console.warn` and `console.error`.
- `no-restricted-properties`: `process.stdout` and `process.stderr`.
- `no-restricted-syntax`: `response.status` as an argument of a new `HttpError`,
  `ApiException` and the like, and an error logged under `e`, `error` or
  `exception` instead of `err`. In `feature/` and `domain-logic/` also `app.log`,
  `server.log` and `fastify.log`.

### Stricter checks for disable comments, promises and tests

These rules are new or stricter. All are at `error`, so existing code may get
new errors. This is breaking.

In `base`, and so in `recommended`:

- `@eslint-community/eslint-comments/no-unlimited-disable`: an `eslint-disable`
  comment without rule names.
- `@eslint-community/eslint-comments/require-description`: an `eslint-disable`
  comment without a reason, or one that sets a rule, such as
  `/* eslint no-console: off */`. Migration: write the reason after `--`, as in
  `// eslint-disable-next-line no-console -- the CLI prints its result`.

`base` now registers the plugin `@eslint-community/eslint-comments`. If your
config registers it too, remove yours, or ESLint stops with
`Cannot redefine plugin`.

In `typescript`, and in `typescriptTypeAware` of `@lint-suite/oxlint-config`:

- `@typescript-eslint/no-misused-promises` was a warning and is now an error.
- `@typescript-eslint/no-deprecated` is new, see
  [Use of deprecated APIs](#use-of-deprecated-apis).

In `vitest`:

- `vitest/no-conditional-in-test`: an `if` in a test. Migration: replace
  `if (!x) return;` or `if (!x) throw …` with `assert(x, 'reason')` from
  `vitest`, which also narrows the type. Without the second argument, the error
  is empty. `assert(x)` also fails on `0` and `''`, so turn
  `if (x === undefined)` into `assert(x !== undefined, 'reason')`. A test that
  returned early can fail now, because it never checked anything before.
  To skip a test on purpose, such as when a program is not installed, use
  `it.skipIf(condition)`. Vitest reads the condition when the file loads, so a
  variable that `beforeAll` sets is still empty then. Use `ctx.skip(condition)`
  inside the test for those.
- `vitest/no-duplicate-hooks`: the same hook twice in one `describe` block.
- `vitest/require-to-throw-message`: `toThrow()` without the expected error.
- `vitest/prefer-vi-mocked`: `fn as Mock` instead of `vi.mocked(fn)`.
  `eslint --fix` changes it.

Oxlint does not run the two comment rules, `vitest/no-conditional-in-test` and
`vitest/prefer-vi-mocked`.

### Optional chains in `expect()`

The `vitest` preset now enables `local/no-weak-optional-expect` from
`@lint-suite/eslint-no-weak-optional-expect`. It reports an `expect()` that also
passes when the value is missing, such as
`expect(result?.error).toBeUndefined()`. This is breaking. Migration: add
`assert(result, 'reason')` and drop the `?.`. The
[README](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/eslint/no-weak-optional-expect/README.md)
lists the matchers.

### Custom rules that see more

These rules missed cases that they were meant to report. This is breaking. The
`local/` rules are in the `typescript` preset.

`local/util-purity` checked only files named `*.util.ts` directly in a `utils/`
folder. It now checks every file at any depth below `utils/`, and `*.util.ts`
files anywhere. New reports:

- A file below `utils/` that is not named `*.util.ts`. Migration: rename it, or
  move it out of `utils/`. `index.ts` and files in a `common/` folder below
  `utils/` keep their names.
- `navigator`, `location`, `history`, `CSS`, `matchMedia` and the three
  observers `MutationObserver`, `ResizeObserver` and `IntersectionObserver`.
  Migration: pass the value in as a parameter.
- `timer`, `interval` and `animationFrames` from `rxjs`, the timers from
  `node:timers`, and `inject` from `@angular/core` under another local name.

A module-level `Set` or `Map` that the file only reads is no longer reported.

`local/type-placement` skipped `state.type.ts` files and missed values that a
`*.type.ts` file does not export. It now reports every `const`, `let`,
`function`, `class` and `enum` at the top level of a `*.type.ts` file.
Migration: move the value to a `*.const.ts` file or beside the code that uses
it. Declarations with `declare` pass.

`local/no-unused-exports` treated every `index.ts` as public, so an inner barrel
hid dead code. Now only the barrels of a project are public: `src/index.ts`, the
`index.ts` in the root folder of a project, one that a tsconfig `paths` alias
names, also with a `*`, and the files that the `package.json` names. Files in a
test folder, such as `test/` or `stubs/`, are public too. The rule reports an inner
barrel that no file imports, and the names in it that no file imports.
Migration: delete them, or list a file that is read from outside in
`entryPoints`. An export that only a spec or its stub imports is no longer
reported when a `tsconfig.spec.json` beside the tsconfig of the file includes
that spec.

`modular-boundaries/modular-boundaries` of the `boundaries` preset now reports
an import when a tag of one of the two projects looks like a typo, such as
`type:libb` for `type:lib`. Until now such a project passed every check.
Migration: correct the tag.

The same rule now reports an import through a tsconfig `paths` alias that leads
to a workspace package which the `package.json` of the importing project does
not declare. `modular-boundaries/dependency-checks` counts such an import as a
use of the package: it asks for the missing entry and no longer calls an
existing one unused. Migration: declare the package; `eslint --fix` adds it in
a pnpm workspace.

### Repairs that can report more

These repairs close gaps in existing rules, so a rule listed here can report more
in your code. This is breaking.

ESLint, and the presets of `@lint-suite/oxlint-config` that run the same rules:

- `local/type-placement` and `local/test-file-shape` count folder names from the
  workspace root, or without one from the outermost project in the working
  directory. A checkout below a folder such as `common`, `fixtures` or `testing`
  no longer exempts files, and one below `helpers` no longer makes
  `local/test-file-shape` report every file. Files in a fixture that holds a
  workspace of its own, such as one with an `nx.json`, are checked too. Migration:
  fix the reports, or turn the rule off for that fixture.
- `local/spec-beside-module`: in a repository without a workspace root, the
  `ignore` globs for a nested project start at the outermost project in the working
  directory. Migration: write `libs/orders/src/order.ts`, not `src/order.ts`.
- `local/no-call-in-condition` reports a call of a computed member whose key is
  named like a predicate, such as `if (checks[isReady]())`, when no type
  information is available. Migration: store the result in a `const` and test that.
- `local/util-purity` reports a dynamic import of a banned module that is written
  as a template literal without expressions, such as ``import(`node:fs`)``.
  Migration: move the import out of the util.
- `lint-suite-angular-template/no-unstyled-classes` checks components whose
  `@Component` keys are in quotes, such as `'templateUrl'`. Migration: add the
  style, or remove the class.

Stylelint:

- `lint-suite/no-unused-classes` checks components with quoted keys too. A folder
  that cannot be read no longer hides the other templates that link a stylesheet,
  so stylesheets that went unchecked are now checked. `[attr.ngClass]`,
  `[class.ngClass]` and `[style.ngClass]` set no class from their value, so a value
  there that cannot be read no longer keeps the stylesheet from being checked.
  Migration: delete the unused class, or list it in `ignoreClassPatterns`.
- The `stylelint` preset checks inline `styles` whose key is in quotes, such as
  `'styles'`.

Only Oxlint:

- `storybook/no-uninstalled-addons` of the `storybook` preset also checks
  `.storybook/main` in nested projects, such as `apps/shop/.storybook/main.ts`, and
  files ending in `.mts` or `.cts`. Migration: install the addon, or correct its
  name.

### Repairs that report less

These repairs remove wrong reports, and a crash.

- All rules and presets that look for the workspace root: a `turbo.json` with a
  comment no longer makes a package folder the root, and a `package.json` or
  `turbo.json` that starts with a byte order mark is read.
- `local/named-callback`, `local/file-kind-placement`, `local/util-purity` and
  `local/spec-beside-module`: in a repository without a workspace root, a project
  with its own `package.json` inside a test folder, such as `test/fixtures/app`,
  counts as test code when ESLint runs from the repository root.
- `local/util-purity` no longer reports a computed member such as `Math[random]` or
  `Date[now]`, where the key is a variable.
- `local/no-unused-exports`: `entryPoints` patterns such as `src/public-api.ts` now
  match, from the project folder of the file or from the workspace root. An
  `index.ts` that a tsconfig path names without `.ts`, such as
  `./src/orders/index`, is an entry point.
- `lint-suite-angular-template/no-unstyled-classes` no longer reports a class whose
  style belongs to a component with another file name, when the `templateUrl` of
  that component names the template, such as `landing.component.ts` with
  `./hero.component.html`.
- `@angular-eslint/template/prefer-ngsrc` is off in `index.html`. Angular does not
  compile such a page, so `ngSrc` has no effect there. Migration: remove the disable
  comments for it, which are now unused.
- `lint-suite/no-unused-classes`, a Stylelint rule, reads the classes set with
  `ngClass="card"`, `[className]`, `[attr.class]` and `[classList]`, and no longer
  reports them as unused. A value there that cannot be read, such as
  `[className]="x()"`, leaves the stylesheet unreported. A folder that cannot be
  read no longer makes it report classes that are used.
- `lint-suite/no-unused-classes` reads `@extend .btn !optional` and no longer
  reports `btn` as unused.
- The `fastify` preset no longer reports `app.log`, `server.log` and `fastify.log`
  as a direct argument, as in `useAppLogger(app.log)`. The other uses in `feature/`
  and `domain-logic/` are now reported by `no-restricted-syntax`, until 4.3.1 by
  `no-restricted-properties`. Migration: name `no-restricted-syntax` in the disable
  comments for them, and remove the comments that are now unused.
- `lint-suite/no-unused-classes` gives an invalid-option warning instead of a crash
  when `ignoreClassPatterns` is not a list or holds a broken regular expression.

### Messages that show the code to write

The messages of five rules now contain the constant to write, such as
`const box = { width };`. Code that is longer than 80 characters or spans lines
is printed as `…`, and `<name>` stands for a name that you choose. The rules:

- `local/no-nested-object-value`
- `local/chain-receiver-name`
- `local/no-spread-expression`
- `local/no-call-in-condition`
- `local/ternary-branch-shape`

The new messages do not change what the rules report. The suggestions of the first
four rules did change, see
[Fixes and suggestions that keep the code working](#fixes-and-suggestions-that-keep-the-code-working).
`local/no-nested-object-value` also no longer suggests a fix when the key cannot name
the constant, and prints `<name>` in the message. That is a reserved word, such
as `default`, or a name that is already in use, as in
`{ user: { ...user, id } }`. Two equal keys in one block get the name only once.
If a snapshot holds the old text, update it.

### Fixes and suggestions that keep the code working

Some fixes and suggestions broke the code. What these rules report is unchanged by
this.

`local/arrow-fits-line`: the fix removes every pair of parentheses around the body,
so it no longer writes code that does not parse. There is only a report, without a
fix, when the fix would drop a comment inside the parentheses or move the body away
from a comment such as `// @ts-expect-error` or `// eslint-disable-line`.

Five rules suggest a constant above the statement:
`local/no-grouped-condition`, `local/chain-receiver-name`,
`local/no-spread-expression`, `local/no-nested-object-value` and
`local/no-call-in-condition`. They still report, but suggest nothing, when:

- the constant would break the code, such as in an `else if`, in a branch without
  braces or for a later constant of one declaration.
- the constant would separate a comment such as `// @ts-expect-error` or
  `// eslint-disable-next-line` from its code.
- the name of the constant is in use, or an earlier suggestion in the same block
  has it.
- `&&`, `||`, `??`, `?:` or `?.` can skip the code, and it holds a call, a member
  read, a list spread, `in` or `instanceof`. `local/no-call-in-condition` still
  suggests a constant there.
- the code is inside a destructuring pattern, which can read a name that the same
  pattern sets.

Other changes to these suggestions:

- There is a space between the name and a keyword next to it, so
  `typeof[a, b].length` no longer becomes `typeofvalue.length`.
- `local/chain-receiver-name`, `local/no-spread-expression` and
  `local/no-nested-object-value` put the constant inside the `case` or namespace
  that holds the statement, not above the whole `switch` or namespace.
- `local/no-nested-object-value` counts all cases of a `switch` as one block, so the
  message and the suggestion use a name only once for all of them.
- `local/no-grouped-condition` no longer copies code when the statement does not
  start its line, and puts the constant before `export` instead of exporting it.
- `local/no-call-in-condition` also suggests a constant for a call in an exported
  `const`. It no longer suggests one named after the key of a computed member, such
  as `kindResult` for `handlers[kind]()`.

### Layers, tests and Angular code

These presets, and their Oxlint counterparts, report more. This is breaking.

`boundaries`, and so `recommended`:

- `boundaries/dependencies` finds the layers from the workspace root, so
  `eslint .` in a project folder reports the same as a run in the root.
- `test` and `config` (or `configs`) are layers now. Production code that imports
  from `test` is reported, and so is an `index.ts` outside `test` that exports a
  stub, a mock or anything below `test`. Migration: import test code by its own
  path, and only in tests.
- `ui`, `utils` and `common` may not import from `config`. Migration: pass the
  value in as an input or a parameter.

`typescript`, and so `recommended`:

- `as` and `<T>` assertions are errors in specs, e2e tests, stories, stubs and
  mocks too. Only `as const` is allowed. Migration: type the value, or check it
  at runtime.
- `void firstValueFrom(…)` and `void lastValueFrom(…)` are errors, because they
  drop the error of the promise. Migration: add a `.catch()`, or `catchError` in
  the pipe.

`vitest`:

- A test that ends on a check that a variable is defined or truthy, and checks
  nothing else about a value. `toBeDefined()` passes when a test beside it checks
  a value. Migration: check its value.
- `expect` inside a `subscribe` or `addEventListener` callback, which may never
  run. It passes when the test counts its assertions, waits for a promise that it
  made, or checks that a spy was called. Migration: collect the value and check it after the callback.
- Chained `TestBed.override…()` calls. Migration: write one statement per call.

`angular`:

- `window`, `navigator`, `sessionStorage`, `matchMedia`, `requestAnimationFrame`,
  `CSS` and the three observers, below `src/` but not in tests, workers and
  `main.ts`. In `*.util.ts` files, `local/util-purity` of `typescript` reports them. They do
  not exist during server-side rendering. Migration: keep `inject(DOCUMENT)` in a
  field or constant, then read them from its `defaultView`.
- A `handleError` parameter of an `ErrorHandler` that is not typed as `unknown`.
- A `catchError` in the pipe of a `toSignal` read, because the value then hides the
  loading and error state. This is breaking. Migration, for Angular 22 or later: use
  `rxResource`. Below Angular 22, disable the report on that line.
- A public method whose name ends in `$` and that calls `loading()` or
  `loading(true)` before it returns the Observable. This is breaking. Migration:
  move the body to a private method and return `defer(() => this.start$())`.
  Pass the parameters of the method on.
- An input, output or model after another field, and a field after the
  constructor.
- Route guard and resolver types, such as `CanActivateFn`, outside a `feature` or
  `feature-*` folder: in `src/app/`, and in the other layer folders below `src/`.

`vitest` and `angular` now set `no-restricted-syntax`, with the entries of
`typescript` included. `angular` also sets `no-restricted-globals` and
`@typescript-eslint/no-restricted-types`. ESLint replaces the options of a rule
instead of merging them, so your own entry for one of these three rules has to
repeat what you want to keep. In Oxlint, put `vitest` after `angular`.

`@lint-suite/oxlint-config` now accepts `lint-suite` 5 too. Version 2.0.1 and older do
not, so update both packages together.

### Commented-out code

Three presets now report a comment that holds code. This is breaking. Migration:
delete the comment, or say in words what a reader should know.

- `typescript` enables `local/no-commented-out-code` from
  `@lint-suite/eslint-no-commented-out-code`. The `typescript` preset of
  `@lint-suite/oxlint-config` enables it too.
- `angularTemplate` enables `lint-suite-angular-template/no-commented-out-code`
  from the same package, for HTML comments such as `<!-- <app-order /> -->`.
- `stylelint` enables `lint-suite/no-commented-out-code` from
  `@lint-suite/stylelint-no-commented-out-code`. It also reports a stylesheet, or
  inline `styles`, with nothing but comments. Migration: delete the file and its
  `styleUrl`.

### Colors in stylesheets

The `stylelint` preset now reports colors that are written out: `color-named`
reports names such as `red`, `color-no-hex` reports `#fff`, and
`function-disallowed-list` reports `rgb()`, `hsl()`, `oklch()` and the other
color functions. Inline `styles` are checked too. This is breaking. Migration:
move the color to a custom property in a file such as `_tokens.scss` and use
`var()`. If your colors are in a file with another name, turn the rules off for
it. The
[README](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/lint-suite/README.md#colors)
lists the file names and shows the override.

If you set `function-disallowed-list` yourself, your list can replace this one.
The README says when.

### Disable comments in stylesheets

The `stylelint` preset now reports a `stylelint-disable` comment that names no
rule, gives no reason or hides no problem. This is breaking. Migration: write the
rule and the reason, as in
`/* stylelint-disable-next-line color-no-hex -- the brand sets this color */`, and
delete comments that hide nothing. That includes comments for a color rule in a
file such as `_tokens.scss`, where the rule is off.

### File kinds in their layer folder

The `boundaries` presets for ESLint and oxlint now enable
`local/file-kind-placement` from `@lint-suite/eslint-file-kind-placement`. It
reports a file whose kind does not fit its layer folder, such as
`data-access/order.guard.ts`. This is breaking. Migration: move the file, or set
the folders of the kind in the
[`kinds` option](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/eslint/file-kind-placement/README.md#options).

### New rule for tests that act inside `it`

`local/no-action-in-it` from `@lint-suite/eslint-no-action-in-it` reports an
action inside an `it` or `test` block. No preset enables it. The
[README](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/eslint/no-action-in-it/README.md)
shows how to turn it on.

### Import rules for projects and slices

`boundaries`, and so `recommended`, reports more imports. This is breaking.

- `modular-boundaries/modular-boundaries` got a list of what each tag may
  import. `type:lib` and `type:app` may import only `type:lib`;
  `layer:frontend` and `layer:backend` may import their own layer and
  `layer:shared`; `layer:shared` may import only itself. A project with one of
  these tags can no longer import a project without it. Migration: tag every
  project, or set `depConstraints` yourself.
- `no-cross-slice-import/no-cross-slice-import` is new: a feature slice, such as
  `src/orders/` with a `feature/` folder, imports from another slice past its
  API. Migration: export the code from the API, see
  [A public API for slices](#a-public-api-for-slices), or move it to
  `src/common/`.

### Barrels that hide nothing

The `boundaries` presets for ESLint and oxlint, and so `recommended`, now enable
`meaningful-barrel/meaningful-barrel` from `@lint-suite/eslint-meaningful-barrel`.
This is breaking. It reports an index file, such as `index.ts`, that only
re-exports, when it:

- names one file, in any form.
- names two or more files, some of them with `export *`, `export * as` or an
  exported `import * as`.

The root barrel of a project is always allowed: `index.ts` or `src/index.ts` of a
folder with a `package.json`, `project.json` or `ng-package.json`, and one that the
`package.json` or a tsconfig `paths` alias names. Migration: import the files
directly and delete the barrel, or name the exports of two or more files. There
is no autofix. The
[README](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/eslint/meaningful-barrel/README.md)
has examples.

### Specs beside modules

The `vitest` presets for ESLint and oxlint now enable `local/spec-beside-module`
from `@lint-suite/eslint-spec-beside-module`. This is breaking. It reports a `.ts`
file below `src/` that has no spec in its own folder:

- in `domain-logic/` and `utils/`, every file with a class or a function.
- in `feature/`, `ui/` and `data-access/`, and outside the layer folders, only a
  file that also decides something, such as with an `if`, a loop or `??`.

Migration: add the spec, or list the file under
[`ignore`](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/eslint/spec-beside-module/README.md#options)
when a spec in another folder covers it.

The ESLint preset now also matches every `.ts` file below `src/`. If your config
uses `vitest` without a preset that sets a TypeScript parser, ESLint reports a
parsing error in those files. Migration: add `recommended` or `typescript`, or
set the parser yourself with
`{ files: ['**/*.ts'], languageOptions: { parser: tseslint.parser } }`, where
`tseslint` is `typescript-eslint`.

### Long callbacks

The `typescript` presets for ESLint and oxlint, and so `recommended`, now enable
`local/named-callback` from `@lint-suite/eslint-named-callback`. This is breaking.
It reports a function that is passed directly as an argument and has more than one
statement. Test code is exempt, and so are callbacks of `computed`, `effect`,
`Promise` and a few more. Migration: name the callback: move it to a function above
the call and pass the name. For a function that should take a long callback, set
[`ignoreCallees`](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/eslint/named-callback/README.md#options).

### Files, servers and the environment in one place

In a layer folder below `src/`, `boundaries` now reports imports of Angular's
`HttpClient` and of Node's file, HTTP and SQLite modules, and the global `fetch`,
outside `data-access/` and `config/`. A lone `src/utils/` or `src/common/` is
checked too. In `feature/`, `domain-logic/`, `ui/` and `data-access/`, it reports
`process.env`, and `env` imported from `node:process`, outside `*.schema.ts` and
`config/`. This is breaking. Migration:
move the call to `data-access/` and pass the result in. The
[README](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/lint-suite/README.md#the-outside-world-stays-in-data-access)
lists the folders.

For these files, `boundaries` now registers the plugin `@typescript-eslint`. This
is breaking if you use `boundaries` without `recommended` next to another copy of
that plugin: ESLint stops with "Cannot redefine plugin". Migration: install one
version of `typescript-eslint`.

### Structure of an Angular app

`angular` reports four more things. This is breaking.

- A function at the top level of a `*.routes.ts` file with an Angular route
  table, unless it returns the table. Migration: move it to its own file.
- `developmentMode` of NGXS, or `disabled` of its devtools plugin, with a literal
  or an environment value. Migration: use `isDevMode()`.
- In `src/app/`, an import from the `feature/` barrel or the root barrel, which
  pulls lazy pages into the start bundle. Migration: import the file itself.
- In `src/app/`, `process.env` outside `*.schema.ts` and `config/`.

The first two are entries of `no-restricted-syntax`, next to the other entries
of `angular` and `typescript`. If you set that rule yourself, repeat the
entries you keep.

### Less work by hand

- `eslint --fix` now fixes `local/no-inline-return-object` when the function
  declares its return type. It adds `const status: Status = { … };`, named after
  the type, and returns it.
  For an `if` without braces, it adds the braces.
- `@typescript-eslint/naming-convention` now allows `UPPER_CASE` names and names
  with a double leading underscore, such as `__typename`, for properties in types
  and object literals. You can remove disable comments for those.

### Assertions in page objects

In the `playwright` presets for ESLint and Oxlint, `playwright/expect-expect` and
`playwright/prefer-ending-with-an-expect` now count a call whose name is `expect`
followed by a capital letter, such as `cartPage.expectTotal()`. If you set
`assertFunctionPatterns: ['^expect[A-Z]']` for them yourself, you can remove it.
The rules trust the name: they do not check that the method really asserts.

### BEM selector rule

The `stylelint` preset now checks BEM selectors with its own rule,
`lint-suite/bem-pattern` from `@lint-suite/stylelint-bem-pattern`, instead of
`stylelint-selector-bem-pattern`. Breaking changes:

- `plugin/selector-bem-pattern` is now `lint-suite/bem-pattern`. Migration:
  rename the rule in your overrides and `stylelint-disable` comments, and replace
  its options with the
  [new ones](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/stylelint/bem-pattern/README.md#options).
  `@define` and `postcss-bem-linter: ignore` comments no longer have an effect.
- A stylesheet with a `.ts` or `.html` file of the same name beside it is now
  checked, even if it is not named `*.component.scss` or `*.component.css`.
  Files named exactly `main` or `index` are not. Use the `exclude` option to
  skip a file.
- Classes and element names after `:host` or another pseudo-class are now
  checked, so `:host .card`, `:host tr` and `.table:hover .card` are reported in
  `table.component.scss`.
- Custom properties declared outside a style rule, such as in a `@mixin`, in
  `@keyframes` or directly in `@media`, are now checked too.
- A component stylesheet whose name is not made of hyphen-separated words, such
  as `foo_bar.component.scss`, gets one file name problem and no other BEM
  checks.

These no longer cause a report:

- Modifier and state classes on the same element: `.table.table--big`,
  `.table.is-open`.
- Prefixed blocks such as `.sng-table` and `--sng-table-gap`, once you set
  `prefixes: ['sng']`.
- Names with interpolation, such as `.table__row-#{$i}`, which are skipped.

### Modifier without its base class

The `angularTemplate` preset now enables
`lint-suite-angular-template/no-modifier-without-base` from
`@lint-suite/eslint-no-modifier-without-base`. It reports a BEM modifier class
such as `table__row--active` on an element that lacks the base class
`table__row`, so existing templates may get new errors. Migration: add the base
class to the element. If a directive adds it, list the modifier in the rule's
[`ignoreClassPatterns`](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/eslint/no-modifier-without-base/README.md#options).

If your config registers a plugin under the name `lint-suite-angular-template`
itself, remove that entry. The preset now registers one plugin with all
three template rules there, and ESLint stops with
`Cannot redefine plugin "lint-suite-angular-template"` when the two differ.

### BEM class names in templates

The `angularTemplate` preset now enables
`lint-suite-angular-template/bem-class-pattern` from
`@lint-suite/eslint-bem-class-pattern`. It reports a class name that looks like
BEM but does not match `block__element--modifier`, such as `table__row__cell`,
`table--big--wide` or `table_active`, so existing templates may get new errors.
Migration: rename the class in the template and its stylesheet, for example to
`table__cell`. If the class comes from another library, list it in the rule's
[`ignoreClassPatterns`](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/eslint/bem-class-pattern/README.md#options).

### Class names behind operators in `[class]`

Two existing rules now read the class names behind `&&`, `||`, `??` and
parentheses in `[class]`, such as `big` in `[class]="active && 'big'"`. Before,
they did not. This is breaking, because both can report more:

- `lint-suite-angular-template/no-unstyled-classes` reports such a name when no
  stylesheet of the component selects it. Migration: add the style, remove the
  class, or use the rule's
  [`globalStyles` or `ignoreClassPatterns`](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/eslint/no-unstyled-classes/README.md#options).
- `lint-suite/no-unused-classes`, a Stylelint rule, skips a stylesheet when its
  template has a class value that it cannot read. `active && 'big'` can be read
  now, so unused classes in that stylesheet are reported. The same holds for
  `[ngClass]`. Migration: delete the unused class, or list it in the rule's
  [`ignoreClassPatterns`](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/stylelint/no-unused-classes/README.md#options).

The two new template rules above, `no-modifier-without-base` and
`bem-class-pattern`, read these names in the same way.

Which names are read:

- `active && 'big'`: only the right side, `big`.
- `size || 'big'` and `size ?? 'big'`: both sides. `big` is read, but `size` is
  unknown, so `no-unused-classes` still skips the stylesheet.
- `(big ? 'big' : 'small')`: the names inside the parentheses.
- Strings built with `+`, calls and pipes are still not read.

Bound `routerLinkActive`, `animate.enter` and `animate.leave` are read in the
same way.

### Global stylesheets in a workspace

`local/no-unstyled-classes` now finds the files of `globalStyles` from any
working directory. It looks below the project folder of the template, in the
workspace root and in the folder ESLint runs in, and merges every file it finds.
Until now it looked only in the last one, so a lint of a single library reported
classes that the global stylesheet styles.

### Global styles of the Angular build

`lint-suite-angular-template/no-unstyled-classes` now finds the global
stylesheets of an Angular build by itself. It reads `styles` and `includePaths`
from the targets in `project.json`, `package.json`, `angular.json` and
`nx.json`. An app knows its own global styles. A library, or a project without
`styles`, knows those of every project in the workspace. This can only remove
reports.

You can delete `globalStyles` when it only repeats the `styles` of the build.
Keep it for files that no build names, such as one that a `.ts` file imports. The
[README of the rule](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/eslint/no-unstyled-classes/README.md#global-styles-of-the-build)
lists what is read and the limits.

### Unused classes in global stylesheets

`lint-suite/no-unused-classes`, a Stylelint rule, now checks global stylesheets
too. Until now it skipped them, because they have no template of their own. This
is breaking, because the `stylelint` preset turns the rule on.

A stylesheet without a template is global when the `styles` of a build in the
workspace name it, or when a stylesheet named there loads it. A class in it is
reported when no template or code file of the workspace names it and no
stylesheet extends it. Specs, lint configs and files that git ignores do not
count. The message is
`Unexpected class ".x" not used anywhere in the workspace`.

Migration: delete the class. If something that the rule cannot see sets it, such
as a library, add it to `ignoreClassPatterns`. Your own list replaces the
default, so keep `^(js|qa|mat|cdk|mdc)-` in it:

```js
'lint-suite/no-unused-classes': [true, { ignoreClassPatterns: ['^(js|qa|mat|cdk|mdc)-', '^swiper-'] }]
```

The
[README of the rule](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/stylelint/no-unused-classes/README.md#global-stylesheets)
lists what counts as used and the limits.

### Listing the files of a workspace

The rules of `@lint-suite/eslint-modular-boundaries` and
`lint-suite-angular-template/no-unstyled-classes` ask git for the files of the
workspace. A folder in the linted code could look like
a git repository and name a command in its `config`, which git then ran. Git no
longer runs it. This matters when you lint code that you do not trust, such as a
pull request from a fork.

### Inline component styles

The `stylelint` preset now checks the inline `styles` of Angular components in
`.ts` files, with the same rules as stylesheets except
`lint-suite/no-unused-classes`. Nothing changes until your Stylelint command or
editor includes `.ts` files, for example
`stylelint "src/**/*.{css,scss,ts}"`. The
[README](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/lint-suite/README.md#inline-component-styles)
lists the values that are skipped.

If you override a preset rule for `**/*.scss` and start linting `.ts` files, add
`**/*.ts` to that override.

### Type-checked rules

The `typescript` preset, and so `recommended`, now enables ten more type-aware
rules from typescript-eslint, all at `error`. This is breaking: existing code may
get new errors. With them, the preset enables every rule of typescript-eslint's
`recommendedTypeChecked`.

- `@typescript-eslint/no-base-to-string`: an object turned into text as
  `[object Object]`.
- `@typescript-eslint/no-duplicate-type-constituents`: a type listed twice in a
  union or intersection.
- `@typescript-eslint/no-for-in-array`: a `for-in` loop over an array.
- `@typescript-eslint/no-implied-eval`: code passed as text to `setTimeout`,
  `setInterval` or `new Function`.
- `@typescript-eslint/no-redundant-type-constituents`: a type that another type
  in the union makes useless, as in `'small' | string`.
- `@typescript-eslint/no-unnecessary-type-assertion`: an `as` or `!` that does
  not change the type.
- `@typescript-eslint/no-unsafe-enum-comparison`: an enum value compared with a
  number or text.
- `@typescript-eslint/no-unsafe-unary-minus`: a `-` in front of a value that is
  not a number.
- `@typescript-eslint/prefer-promise-reject-errors`: a promise rejected with a
  value that is not an `Error`.
- `@typescript-eslint/unbound-method`: an instance method passed without its
  object. Static methods, such as `Validators.required` in Angular, are allowed.
  The rule is off in `.spec.ts`, `.test.ts` and `.e2e.ts` files, and in
  `.state.ts` files, where NGXS handlers destructure their context.

Migration: run `eslint --fix`, which fixes `no-duplicate-type-constituents` and
`no-unnecessary-type-assertion`, and change the other places by hand. The
[rule page](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/typescript.md)
has an example for each rule. To turn one off, add this after the preset:

```ts
{
  files: ['**/*.{ts,tsx,cts,mts}'],
  rules: {
    '@typescript-eslint/no-base-to-string': 'off'
  }
}
```

### More upstream rules

The presets now enable 16 more rules from ESLint and its plugins, all at `error`.
This is breaking: existing code may get new errors.

`base`, and so `recommended`:

- `array-callback-return`: a callback of `map()`, `filter()` and similar that
  returns nothing on some path.
- `no-constructor-return`: a constructor that returns a value.
- `no-eval`: a call of `eval()`.
- `no-self-compare`: a value compared with itself.
- `no-unreachable-loop`: a loop that can only run once.

`typescript`, and so `recommended`:

- `@typescript-eslint/no-misused-spread`: a class instance, text or another value
  that spread breaks.
- `@typescript-eslint/related-getter-setter-pairs`: a getter that returns a type
  its setter does not accept.
- `@typescript-eslint/require-array-sort-compare`: `sort()` or `toSorted()`
  without a compare function. Arrays of strings are allowed.
- `@typescript-eslint/use-unknown-in-catch-callback-variable`: an error in a
  promise `.catch()` that is not typed as `unknown`.
- `import-x/no-self-package-import`: a package that imports itself by name
  through its own `exports`. In a workspace,
  `modular-boundaries/modular-boundaries` reports the same import.

`angular`:

- `@angular-eslint/no-global-document`: the global `document` in a component,
  directive, pipe or service, also inside `afterNextRender()` and after an
  `isPlatformBrowser()` check. Migration: use `inject(DOCUMENT)`.

`angularTemplate`:

- `@angular-eslint/template/no-multi-token-class-key`: several class names in one
  key of a `[class]` object. Angular ignores such a key.
- `@angular-eslint/template/prefer-let-for-async-pipe`: the same `async` pipe
  twice in one view. Migration: put the result in a `@let`.
- `@angular-eslint/template/no-outerhtml`: the `outerHTML` property or attribute.
- `@angular-eslint/template/require-switch-default`: a `@switch` without a
  default. Migration: add `@default never;`, which fails the build when a case
  is missing. Read a signal into a `@let` first, and write
  `@default never(item);` for a union of objects. A plain `string` needs a
  `@default` block.

`vitest`:

- `vitest/require-awaited-expect-poll`: `expect.poll()` or `expect.element()`
  without `await`.

`eslint --fix` does not fix any of them. The
[rule pages](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/README.md)
have an example for each rule. To turn one off, set it to `'off'` after the
preset.

### Dependencies of bundled private packages

`modular-boundaries/dependency-checks` no longer reports a dependency as unused
when a published package needs it only through a private workspace package
(`"private": true`) that it imports by name. If you listed such a package in
`ignoredDependencies`, you can remove it.

### Unused exports and unresolved imports

- `local/no-unused-exports` now treats the source files that the `exports` field
  of the nearest `package.json` points to as entry points. You can remove them
  from `entryPoints`.
- The `typescript` preset, and so `recommended`, turns `import-x/no-unresolved`
  off for TypeScript files, because TypeScript already reports an import it
  cannot find. JavaScript files keep the rule. Migration: if you lint TypeScript
  without type-checking it, turn the rule on again after the preset.

### Deprecated ESLint rules

ESLint 11 removes its own `max-len` and `spaced-comment` rules, so the `base`
preset, and so `recommended`, no longer uses them. Breaking changes:

- `max-len` is now `@stylistic/max-len`, with the same options.
- `spaced-comment` is gone. `@stylistic/spaced-comment` was already on, so most
  comment problems were reported twice. `/// <reference />`, `/*! ... */` and
  lines of only slashes are no longer reported.
- `@lint-suite/oxlint-config` no longer runs `eslint-js/spaced-comment`, for the
  same reason.

Migration: rename both rules in your overrides and `eslint-disable` comments.

### Use of deprecated APIs

The `typescript` preset, and so `recommended`, now enables
`@typescript-eslint/no-deprecated` at `error`. It reports the use of anything
marked `@deprecated`. The Oxlint `typescriptTypeAware` preset runs the same rule
as `typescript/no-deprecated`. This is breaking. Migration: replace the old API,
or turn the rule off.

### Default options of the rules

The rules in the `@lint-suite/eslint-*` packages now declare their defaults in
`meta.defaultOptions`, because the top-level `defaultOptions` is deprecated.
Their behavior is the same. Migration: if your code reads `rule.defaultOptions`,
read `rule.meta.defaultOptions` instead. Rules without options no longer have
either.

### Type of `recommended`

`recommended` now has the type `Config[]` from `eslint/config`, like the presets
it combines. Before, it had the type `ConfigArray` from `typescript-eslint`, and
TypeScript rejected `defineConfig(recommended)` in an `eslint.config.ts`.

### Oxlint config

`@lint-suite/oxlint-config` now accepts `lint-suite` 3 and 4
(`^3.0.0 || ^4.0.0`). Version 1.0.5 and older accept only `lint-suite` 3, so
update both packages together. Other changes in this package:

- It needs `oxlint` 1.98.0 or newer (was 1.88.0). If you use the optional
  `oxlint-tsgolint`, it needs 7.1.2000 or newer (was 7.0.2004).
- `import/no-self-import` now warns in JavaScript files, and
  `storybook/static-csf-properties` is enabled at `error`.
- `typescriptTypeAware` enables the same ten
  [type-checked rules](#type-checked-rules) as the ESLint preset (breaking). Its
  rule names start with `typescript/`, such as `typescript/no-base-to-string`.
- The presets enable 12 of the 16 [new upstream rules](#more-upstream-rules)
  (breaking). The five `typescript/*` ones run only with `typescriptTypeAware`.
  Oxlint cannot run the three template rules and
  `import-x/no-self-package-import`.

### Dependency updates

- `stylelint` is now 18.2.0 (was 17.16.0). Breaking: it needs Node.js
  `^22.22.2 || ^24.15.0 || >=26.0.0`. Migration: update Node.js, and if your
  project installs `stylelint` itself, update it to 18 too. See the
  [Stylelint 18 migration guide](https://stylelint.io/migration-guide/to-18/).
- Peer ranges changed (breaking):
  - `typescript` is now `>=6.0.3 <6.1.0` (was `>=6.0.3`). Migration: stay on
    TypeScript 6.0.
  - `prettier` is now `^3.10.3` (was `^3.9.6`).
  - `eslint` is now `^10.17.0` (was `^10.9.1`) for the standalone ESLint rule
    packages. `lint-suite` depends on the same range.
  - `stylelint` is now 18.2.0 (was 17.16.0) for the standalone
    `@lint-suite/stylelint-no-unused-classes`.
- `angular-eslint` 22.8.0, `typescript-eslint` 8.76.0, `globals` 17.15.0,
  `@eslint/json` 2.1.2, `@stylistic/eslint-plugin` 6.1.0,
  `@vitest/eslint-plugin` 1.6.28, `eslint-config-prettier` 10.2.0,
  `eslint-import-resolver-typescript` 4.4.6, `eslint-plugin-boundaries` 7.4.5,
  `eslint-plugin-import-x` 4.20.3, `eslint-plugin-playwright` 2.12.3,
  `eslint-plugin-storybook` 11.0.7, `stylelint-config-recess-order` 7.10.2,
  `stylelint-config-standard` 41.1.0, `stylelint-config-standard-scss` 18.0.0
  and `stylelint-scss` 7.5.0.
- New upstream checks (breaking: new findings):
  - `stylelint`: `selector-no-deprecated` at `error`, for selectors such as
    `::shadow` and `:focus-ring`. `--fix` replaces some of them.
  - `stylelint`: `order/properties-order` now also sorts newer properties, such
    as `text-box`, `field-sizing` and `animation-range`. Migration: run
    `stylelint --fix`.
  - `storybook`: `storybook/static-csf-properties` at `error`. Values that
    Storybook reads without running the file, such as `title`, must be static.
  - `storybook`: `storybook/await-interactions` now also checks functions
    imported from `storybook/test`, such as `userEvent` and `expect`. Migration:
    add `await`.
  - `base`, and so `recommended`: `import-x/no-self-import` now warns in
    JavaScript files too; `--max-warnings=0` gates fail. In TypeScript files it
    stays an error.
  - `typescript`, and so `recommended`: `import-x/order` now wants `../` imports
    before `./` imports. Before, it wanted the reverse. Migration: run
    `eslint --fix`.
  - `typescript`, and so `recommended`: `local/no-unused-exports` now reports on
    line 1 of the file. Before, it reported on the first statement, so an
    `eslint-disable-next-line` comment above that statement no longer works.
    Migration: put `/* eslint-disable local/no-unused-exports */` at the top of
    the file.
  - `base` without `prettier`: `@stylistic/list-style` replaces
    `@stylistic/array-bracket-spacing` and `@stylistic/object-curly-spacing`,
    and also checks line breaks in lists. `recommended` is unaffected.
    Migration: run `eslint --fix`, and if you turned one of the two old rules
    off, turn `@stylistic/list-style` off instead.
  - `base` without `prettier`: `@stylistic/type-generic-spacing` now also
    reports spaces around type arguments, such as `Map < string >`. Migration:
    run `eslint --fix`.
- Rules removed upstream. A config that still turns one on fails, so remove or
  rename the entry:
  - `@stylistic/exp-list-style` is now `@stylistic/list-style`.
  - `@stylistic/jsx-indent`, `@stylistic/jsx-props-no-multi-spaces` and
    `@stylistic/jsx-sort-props` are gone.
  - `storybook/meta-inline-properties` is gone. Use
    `storybook/static-csf-properties`.
  - Stylelint's `declaration-block-single-line-max-declarations` is gone, so the
    `stylelint` preset no longer reports several declarations on one line.

### Rule pages

Every preset except `recommended` and `prettier` now has a
[page](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/README.md)
that lists its active rules, each with its severity, its options and a Wrong and
a Right example. If several presets turn on the same rule, one page has the
examples and the others link to it. `recommended` only combines other presets,
and `prettier` only turns rules off.

## v3.0.1

### RxJS rule names

The `rxjs` preset now sets its rules only as `@smarttools/rxjs/<rule>`. Before,
it registered the same plugin a second time under the name `rxjs`. Breaking
changes:

- `rxjs/<rule>` is now `@smarttools/rxjs/<rule>`. Migration: rename the rules in
  your overrides and `eslint-disable` comments.
- `@smarttools/rxjs/no-async-subscribe` is now off. The preset always meant to
  turn it off, but did so only under the old name, so async functions passed to
  `subscribe` were reported as errors. In TypeScript files,
  `@typescript-eslint/no-misused-promises` from the `typescript` preset still
  warns about them. JavaScript files have no such check. To get the error back,
  add this after the preset:

```ts
{
  files: ['**/*.{js,jsx,cjs,mjs,ts,tsx,cts,mts}'],
  rules: {
    '@smarttools/rxjs/no-async-subscribe': 'error'
  }
}
```

## v2.3.0

### Workspace project boundaries

The `boundaries` config, and so `recommended`, now enables
`modular-boundaries/modular-boundaries` from
`@lint-suite/eslint-plugin-modular-boundaries` (named
`@lint-suite/eslint-modular-boundaries` since 3.0.0). It reads pnpm, npm, Nx,
Turborepo and moon workspace files and checks imports between workspace
projects. Outside a workspace it does nothing. Breaking changes:

- A project tagged `type:lib` or `type:app` that imports a project tagged
  `type:app` is reported (`notTagsConstraintViolation`). Apps are leaves:
  move code another project needs into a `type:lib` project. Untagged
  projects are unconstrained. Tags come from `project.json` `tags`,
  `package.json` `nx.tags`, or a top-level `package.json` `tags` array.
- An import that closes a cycle between workspace projects is reported
  (`noCircularDependencies`).
- In a project with its own `package.json`, an npm or workspace package that
  the manifest does not declare is reported (`undeclaredDependency`). This
  includes tooling installed only at the workspace root, such as `vitest`
  imported from a package's spec files. Migration: declare it in that
  package's `devDependencies`, or set `checkUndeclaredDependencies: false`.
- A relative import into another project, or a project importing itself by
  package name or path alias, is reported.

To change the constraints or turn a check off, set the rule again in a later
config entry. ESLint replaces the options rather than merging them, so repeat
the `depConstraints` you want to keep:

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
            { sourceTag: 'type:lib', notDependOnLibsWithTags: ['type:app'] },
            { sourceTag: 'type:app', notDependOnLibsWithTags: ['type:app'] },
            { sourceTag: '*', onlyDependOnLibsWithTags: ['*'] }
          ],
          checkUndeclaredDependencies: false
        }
      ]
    }
  }
];
```

Do not register `@lint-suite/eslint-modular-boundaries` under the
`modular-boundaries` key yourself alongside the umbrella; reconfigure the
umbrella's rule as above.

### Drop @nx/eslint-plugin dependency

`lint-suite` no longer depends on `@nx/eslint-plugin`, so installs no longer
pull in `nx`, `@nx/*` and their Babel tree. The `javascript` and `typescript`
presets are rebuilt on `@eslint/js` and `typescript-eslint` recommended,
without the legacy parser options and rule overrides that came from the Nx
configs. Breaking changes:

- The `@nx` plugin is no longer registered, so `@nx/*` rules fail with
  "Could not find plugin @nx". Migration: install `@nx/eslint-plugin` and add
  `{ extends: [...configs['flat/base']] }` (with
  `import { configs } from '@nx/eslint-plugin'`) and no `files` key.
  `plugins: { '@nx': nxPlugin }` works at runtime but fails typecheck.
- Composing `base`, `javascript` or `typescript` without `prettier` now reports
  formatting-related rules (`@stylistic/*` plus core `curly`, `max-len` and
  `no-unexpected-multiline`) that `eslint-config-prettier` used to turn off.
  `recommended` is unaffected. Migration: append `prettier` to your config.
- The default `parserOptions.tsconfigRootDir` for TS files is now
  `process.cwd()` instead of the Nx workspace root, which was found by walking
  up to `nx.json` (or the highest directory with `node_modules/nx`) or read
  from `NX_WORKSPACE_ROOT_PATH`. Anyone who runs ESLint from a subdirectory of
  their repo root, most commonly Nx lint targets with `cwd: {projectRoot}`,
  now resolves tsconfig lookup and relative `project` or `allowDefaultProject`
  paths from that subdirectory. `process.cwd()` is read once when the config
  loads, so a long-lived ESLint process such as an editor server keeps its
  first working directory. Migration: set
  `parserOptions.tsconfigRootDir: import.meta.dirname` in your config, which
  avoids both.
- JS files now report 18 core bug rules that were turned off for them
  (`no-undef`, `no-dupe-keys`, `no-const-assign`, `no-unreachable` and
  others). Most likely hit: `no-undef` for globals the config doesn't know,
  such as test-runner globals in `.js` specs or custom browser globals.
  Migration: add them to `languageOptions.globals`.
- JS files no longer get `@typescript-eslint/*` rules (including
  `ban-ts-comment`, `no-this-alias` and `triple-slash-reference`). They are
  still parsed by `@typescript-eslint/parser`, so your own
  `@typescript-eslint/*` rules set without `files` keep running on JS without
  crashing. Core `no-unused-vars`, `no-unused-expressions`,
  `no-array-constructor` and `no-empty-function` replace their
  typescript-eslint versions; `no-unused-vars` is now `error` (was `warn`).
  Migrations:
  - rename `eslint-disable` comments for these four rules in JS files to the
    core rule name (`--fix` removes the now-unused ones; they warn as unused
    directives otherwise);
  - options set on the typescript-eslint versions without `files` (for
    example `no-unused-vars` `argsIgnorePattern`) no longer reach JS files:
    set the same options on the core rule for JS files, or turn the core rule
    off there if you re-enable the typescript-eslint one (otherwise each
    finding is reported twice).
- `ecmaVersion` is now `latest` (was 2020) for JS and TS files, and `.cjs`
  files get CommonJS scoping (top-level declarations are module-local)
  instead of being parsed as ES modules. No migration expected.
- TS: `@typescript-eslint/no-empty-interface` is no longer set;
  `@typescript-eslint/no-empty-object-type` (already on) covers it.

### Dependency updates

- `angular-eslint` 22.5.0, `typescript-eslint` 8.71.1, `globals` 17.13.0,
  `@eslint/json` 2.1.1, `eslint-plugin-playwright` 2.12.1,
  `eslint-plugin-storybook` 10.6.1, `stylelint` 17.16.0 and `stylelint-scss`
  7.3.0.
- `playwright`: `playwright/no-identical-title` now warns, from
  `eslint-plugin-playwright` 2.12's `flat/recommended`. Duplicate test or
  describe titles in one file are reported; `--max-warnings=0` gates fail.
- New upstream rules enabled at `error` (breaking: new findings):
  - `typescript`: `@typescript-eslint/no-generated-empty-object-type` and
    `@typescript-eslint/no-unsafe-enum-assignment` (both type-aware).
  - `angular`: `@angular-eslint/reactive-context-must-read-signal`.
    `computed()`, `linkedSignal()` or `effect()` that reads no signal.
  - `angularTemplate`: `@angular-eslint/template/prefer-style-binding`.
    `[style]` instead of `ngStyle`.
  - `playwright`: `no-export`, `no-test-return-statement`,
    `no-template-literal-title`, `prefer-ending-with-an-expect`,
    `require-annotation-reason`, `no-action-timeout` and
    `no-magic-timeouts`.
  - `lint-suite/stylelint`: `selector-no-unmatchable`.
- The ESLint peer range stays `^10.9.1`. TypeScript stays on 6.x:
  `typescript-eslint` and Angular do not support TypeScript 7 yet.

## v2.2.0: unread Angular inputs, outputs, and queries

- **Breaking:** `lint-suite-angular/no-unused-instance-fields` now reports
  unread inputs, outputs, and queries: signal `input()`, `input.required()`,
  `model()`, `output()`, `viewChild()`, `viewChildren()`, `contentChild()`,
  `contentChildren()`, and decorated `@Input()`, `@ViewChild()`,
  `@ViewChildren()`, `@ContentChild()`, `@ContentChildren()` fields, plus
  `@Output()` fields initialized with `new EventEmitter()`. A field counts as
  unused when its class, template, and host metadata never read it; parent
  bindings do not count. `outputFromObservable()` fields, `@Output()` fields
  backed by other observables, decorated setters, and inputs of classes that
  declare `ngOnChanges` stay exempt.
- New `allowRxjsInteropFields` option allows unread fields holding
  `@angular/core/rxjs-interop` calls (`toSignal`, `toObservable`,
  `outputToObservable`, `rxResource`).

## v2.1.1: independently installable custom rules

- Extracted all 21 custom rules into `@lint-suite/eslint-plugin-*` and
  `@lint-suite/stylelint-no-unused-classes` packages. Each can be installed
  without the umbrella's unrelated presets and dependencies.
- Kept all `lint-suite/eslint`, `lint-suite/stylelint`, and
  `lint-suite/prettier` entrypoints and existing umbrella rule IDs, severities,
  options, and parser behavior.
- Isolated template and Stylelint disk caches by the owning public package
  name and version. Both plugins can share `LINT_SUITE_CACHE_DIR` safely.
- Replaced workspace-wide release versioning with affected-only independent
  Nx releases. The umbrella adopts exact newly released rule versions.

Existing umbrella consumers need no configuration changes. Standalone
consumers configure their parser and enable the package's single rule
explicitly; see the package README for project-aware rules.

## v1.3.2

Patch release relaxing the `no-confusing-void-expression` rule for better developer experience.

### Changes

- **TypeScript**: `@typescript-eslint/no-confusing-void-expression` now allows arrow shorthand (`ignoreArrowShorthand: true`) and void operator (`ignoreVoidOperator: true`) — common patterns like `() => void doSomething()` and `() => someVoidFn()` no longer trigger errors

---

## v1.3.1

Patch release with rule adjustments based on real-world usage feedback.

### Changes

- **RxJS**: `rxjs/no-subscribe-handlers` is now `off` in test files — subscribe handlers are common and acceptable in tests
- **TypeScript**: `@typescript-eslint/no-extraneous-class` is now `off` in `.action.ts` files — NgRx action classes are intentionally empty
- **Boundaries**: Removed `boundaries/no-unknown` — produced too much noise on real projects
- **Vitest**: Removed `vitest/no-conditional-in-test` — overly strict for real-world test scenarios

---

## v1.3.0

This release is a comprehensive expansion of lint-suite, adding **60+ new rules** across all configuration modules, a new Prettier integration module, and modernized presets for Angular 21, TypeScript-ESLint v8, and testing frameworks.

### Highlights

- New **Prettier** configuration module for seamless formatter integration
- **Angular 21+** control flow and performance rules
- **TypeScript-ESLint v8** strict and stylistic type-checked rules
- Overhauled **Jest** configuration with curated best-practice rules
- Expanded **Vitest**, **Playwright**, and **RxJS** rule sets
- **Circular dependency detection** via `import-x/no-cycle`
- **JSON comment support** for tsconfig and VS Code settings files

---

## Key Features

### Prettier Integration (NEW)

- Disables all ESLint formatting rules that conflict with Prettier
- Must be placed last in the configuration array (handled automatically by `recommended`)
- Zero-config — just include it and Prettier takes over formatting

### TypeScript Rules

- Enforces explicit member accessibility for better code readability
- Requires consistent type imports to standardize import styles
- Warns on missing function return types for improved type safety
- Enforces readonly properties where appropriate
- **v8 type-safety**: Bans confusing `{}`, `Function`, and wrapper object types (`Number`, `String`, `Boolean`)
- **Strict type-checked**: Catches always-true/false conditions, confusing void expressions, dynamic deletes, and unnecessary non-null assertions
- **Stylistic type-checked**: Enforces `find()` over `filter()[0]`, `includes()` over `indexOf()`, modern string methods, and `for-of` loops
- **Deprecated rule replacements**: `no-require-imports` (was `no-var-requires`), `only-throw-error` (was `no-throw-literal`)
- **Safer patterns**: Prevents `delete arr[0]`, enforces `return await` in try/catch for better stack traces
- Special configurations for action, state, and spec files

### Angular Rules

- Enforces OnPush change detection strategy for better performance
- Signal-based component patterns enforcement (`prefer-signals`, `prefer-signal-model`)
- **Angular 21.2.0**: Enforces explicit `DestroyRef` usage (`no-implicit-take-until-destroyed`)
- **Angular 21.2.0**: Prefers `[class]` binding over `ngClass` (`prefer-class-binding`)
- Prevents async lifecycle hooks and enforces lifecycle method ordering
- Modern output patterns (`prefer-output-emitter-ref`, `prefer-output-readonly`)
- Comprehensive template accessibility rules with structured attribute ordering

### Angular Template Rules

- **Modern control flow**: `@if/@else` syntax, `@for/@empty` syntax, contextual `$index`/`$first` variables
- **Performance**: Prefers class bindings, static string properties, warns on template method calls
- **Readability**: Limits conditional complexity to 5, catches incomplete control flow refactoring
- Full accessibility suite (ARIA, alt text, keyboard events, semantic HTML)

### RxJS Rules

- Finnish notation warnings for Observable naming conventions
- Prevents unsafe operators usage (switchMap, takeUntil, catch, first)
- **Subject encapsulation**: Enforces hiding subjects behind observables (`no-exposed-subjects`)
- **NgRx safety**: Prevents infinite loops in effects (`no-cyclic-action`)
- **Observer pattern**: Prefers observer objects over subscribe handlers
- Ensures Observer pattern usage

### Import Organization

- Sophisticated grouping with Angular/NestJS at top, internal paths grouped correctly
- **Circular dependency detection** with configurable max depth
- **Self-import prevention** for cleaner module graphs
- **Consistent type specifier style** (prefer top-level)
- **No anonymous default exports** for better code searchability

### Testing Support

- **Jest**: Curated best-practice rules — consistent `it()` usage, comparison/equality matchers, hooks on top, no conditionals in tests, strict equality preferences
- **Vitest**: Expanded with matcher improvements, spy preferences, parameterized test encouragement, and mock promise shorthand
- **Playwright**: Locator best practices (`prefer-locator`, `prefer-native-locators`), matcher improvements, hooks on top, top-level describe requirement
- Relaxed rules for test files where appropriate

### Code Style & Structure

- Maximum line length (135 characters)
- Maximum file size (150 lines, 300 for test files)
- Consistent comment formatting
- Standardized comma dangle rules
- Catches unused assignments (ESLint v9) and disallows `new Object()`

### Additional Features

- Enforced Module Boundaries with warnings for uncategorized files
- JSON file linting with comment support for tsconfig and VS Code settings
- Storybook CSF enforcement (component property required, deprecated `storiesOf` banned)
- Base JavaScript configurations

## Benefits

- Improved code consistency across projects
- Enhanced accessibility compliance
- Better performance through enforced best practices
- Reduced technical debt
- Streamlined developer experience
- Seamless Prettier integration

## Getting Started

Install the package and extend your ESLint configuration:

```js
import { recommended } from 'lint-suite';

export default [...recommended];
```

Or selectively include only what you need:

```js
import { base, javascript, typescript, prettier } from 'lint-suite';

export default [
  ...base,
  ...javascript,
  ...typescript,
  ...prettier // Must be last to disable conflicting formatting rules
];
```
