# @lint-suite/eslint-call-result-name

An ESLint rule that reports a property read directly from the result of a function call, such as `getData().name`. The result has no name, so you do not see what the call returns, and a second property needs a second call. With a name, the value is read once and can be used again.

After `inject()` of Angular the rule also reports method calls: an injected service belongs in a field or constant of its own.

## Compatibility

Requires ESLint `^10.17.0` and TypeScript `>=6.0.3 <6.1.0`. The package is built and tested with Node.js 24.

## Installation

```sh
pnpm add -D @lint-suite/eslint-call-result-name eslint@^10.17.0 typescript@~6.0.3 typescript-eslint@^8.69.0
```

## Configuration

The plugin does not configure a parser. This flat config parses TypeScript files with type information and turns the rule off in test code, where `expect(value).not` is the usual form:

```js
import plugin from '@lint-suite/eslint-call-result-name';
import tseslint from 'typescript-eslint';

export default [
  {
    files: ['**/*.ts'],
    ignores: [
      '**/*.{spec,test,e2e,e2e-spec,bench,suite,stories,story,stub,mock}.*',
      '**/{test,tests,testing,e2e,*-e2e,__tests__,__mocks__,fixtures,stubs,mocks}/**'
    ],
    languageOptions: { parser: tseslint.parser, parserOptions: { projectService: true } },
    plugins: { 'call-result-name': plugin },
    rules: { 'call-result-name/call-result-name': 'error' }
  }
];
```

The rule itself also skips the folders of the second glob, matched below the workspace root: the globs of a config inside `apps/shop-e2e/` start at that folder, so they cannot match its name. The rule does not look at file names, so the first glob stays necessary.

Type information is optional, see [Without type information](#without-type-information). The rule has no options.

## What it checks

The rule checks each property that stands directly on a call, with a dot or brackets and with or without `?.`. Parentheses, `!`, `as` and `satisfies` around the call change nothing. A write such as `find(id).title = 'new'` and a `delete` count as a read.

| The code                                                                                                           | Result                                                               |
| ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| stands in the test of a `while`, `do` or `for` loop, or in the update of a `for` loop, with no function in between | Allowed, since a name before the loop would read the value only once |
| uses anything from `inject()` of `@angular/core`: `inject(Device).isOnline`, `inject(DestroyRef).onDestroy(stop)`  | Reported, also when the file imports `inject` under another name     |
| calls a method: `getItems().map(draw)`, `load$().pipe(...)`                                                        | Allowed                                                              |
| reads from a call with an argument: `find(id)?.title`, `text.split(',')[0]`, `require('x').y`                      | Reported                                                             |
| reads from a call without arguments, and there is no type information                                              | Allowed, since it can be a signal                                    |
| reads from an Angular signal: `user().name`; or the type of the called value is `any` or cannot be found           | Allowed                                                              |
| reads from any other call: `getData().name`                                                                        | Reported                                                             |

The first row that fits decides. The list in `for (const item of readList(file).items)` is read once, so the rule reports it.

The rule judges each call by the property directly on it. `getState().notes.length` is one report, for `notes`. A chain with two calls can give two reports: `inject(Injector).get(TOKEN).name` reports `get` and `name`.

These are no reads from a call, so the rule leaves them alone:

- destructuring: `const { name } = getData()`
- a new object, `new Order().id`, and an import, `import('./page.js').then`
- an awaited call, `(await load()).name`, which `local/chain-receiver-name` of `lint-suite` reports

## Valid example

```ts
const titleOf = (id: string): string | undefined => {
  const found = find(id);

  return found?.title;
};

const { name } = getData();
```

## Invalid example

```ts
const titleOf = (id: string): string | undefined => find(id)?.title;

const name = getData().name;
```

The rule has no autofix, because the value needs a name that says what it is. Take care with a call behind a condition: in `ready && find(id).title`, a name above the whole expression calls `find` also when `ready` is false.

### A value that changes

One name holds one value. When the value can change between two reads, call again and give the second result its own name:

```ts
const before = readState();

save(before.draft);

const after = readState();

show(after.status);
```

With only `before`, the last line would show the status from before the save.

## Angular fields

Keep each injected service in a field of its own, then read from that field:

```ts
// Before
export class Page {
  public readonly isOnline = inject(Device).isOnline;
  public readonly title = input.required<string>();
}

// After
export class Page {
  private readonly device = inject(Device);

  public readonly title = input.required<string>();

  public readonly isOnline = this.device.isOnline;
}
```

The order of the fields changes with it. `@angular-eslint/inject-at-top` and the field order of `lint-suite` accept only this one:

1. all `inject()` fields
2. inputs, outputs and models
3. the fields that read from an injected field

`isOnline = inject(Device).isOnline` could stand above an input. `isOnline = this.device.isOnline` cannot, and it cannot stand between two `inject()` fields.

`const { isOnline } = inject(Device)` is allowed too, where the service itself is not needed.

## Without type information

`user().name` looks the same for a signal and for a function. Without type information, for example in Oxlint or in a JavaScript file without a project, the rule allows each read from a call without arguments. It still reports calls with an argument, since reading a signal takes none, and everything after `inject()`.

## Known limits

The rule knows an Angular signal by its type: after `null` and `undefined` are taken away, it has the `SIGNAL` key of `@angular/core`. That covers `Signal`, `WritableSignal`, `input()`, `model()`, `computed()`, `linkedSignal()`, `viewChild()`, `toSignal()` and the members of a resource. These reads are reported although a signal is behind them; a name is safe in all of them:

- A signal that is passed on as a plain function, such as `find: () => ElementRef | undefined`.
- A value that is either a signal or a plain function.
- A property of a field of Angular signal forms, `form.email().value`, because the type of a field has no `SIGNAL` key. The method call `form.email().value()` is allowed.
- `untracked(user)?.id`, because the call has an argument.

Signals of other libraries are plain functions by type, so the rule reports them. Turn the rule off in code that uses them.

`inject` from a namespace import, `ng.inject(Device)`, is treated like any other call.

The named `callResultNameRule` export is for composed plugin registries.
