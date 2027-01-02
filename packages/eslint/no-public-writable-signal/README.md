# @lint-suite/eslint-no-public-writable-signal

An ESLint rule for Angular services. It reports a writable signal that a service hands out. Anyone who injects the service can write its state then, so nobody can tell who changed it.

## Compatibility

Requires ESLint `^10.17.0` and TypeScript `>=6.0.3 <6.1.0`. The package is built and tested with Node.js 24.

## Installation

```sh
pnpm add -D @lint-suite/eslint-no-public-writable-signal eslint@^10.17.0 typescript@~6.0.3 typescript-eslint@^8.69.0
```

## Configuration

The plugin does not configure a parser. This flat config parses the TypeScript examples below:

```js
import plugin from '@lint-suite/eslint-no-public-writable-signal';
import tseslint from 'typescript-eslint';

export default [
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    plugins: { 'no-public-writable-signal': plugin },
    rules: { 'no-public-writable-signal/no-public-writable-signal': 'error' }
  }
];
```

## Options

This rule has no options, no automatic fix, and needs no type information.

## What it reports

The rule checks classes with `@Service()` or `@Injectable()`. It reports the name of each public member, with or without the keyword `public`, that gives away something writable:

- a field, a static field or a constructor parameter property,
- a getter or method, and a field that holds a function.

Writable is:

| Kind     | By its type                                                   | Without a type                                                             |
| -------- | ------------------------------------------------------------- | -------------------------------------------------------------------------- |
| signal   | `WritableSignal<T>`                                           | `signal()`, `linkedSignal()`                                               |
| resource | `ResourceRef<T>`, `WritableResource<T>`, `HttpResourceRef<T>` | `resource()`, `rxResource()`, `httpResource()`, also `httpResource.text()` |
| a member | –                                                             | `this.count`, when `count` is a writable member of the same class          |

A type that is written down decides. `public readonly count: Signal<number> = signal(0)` is fine, and so is a getter with the return type `Signal<number>`. A resource is writable because of its `set()` and `update()`.

The names count only when they are imported from Angular: from `@angular/core`, `rxResource` from `@angular/core/rxjs-interop`, and `httpResource` and `HttpResourceRef` from `@angular/common/http`. Another local name (`signal as state`) and a namespace import (`ng.signal`) are known. A function of your own called `signal` is not reported.

## What to do

Make the signal private, give the outside its `asReadonly()`, and write it through a method of the service. Resources have `asReadonly()` too.

## What it does not check

- Components, directives and pipes, also when they are `@Injectable()` too.
- `private`, `protected` and `#private` members.
- Test code: `*.spec.*`, `*.test.*`, `*.e2e.*`, `*.e2e-spec.*`, `*.stories.*`, `*.story.*`, `*.stub.*` and `*.mock.*`, and every file below `test/`, `tests/`, `testing/`, `e2e/`, `__tests__/` or `__mocks__/`.
- A signal inside a public object or array: `public readonly state = { count: signal(0) }`.
- A type of your own that stands for a writable signal: `type Count = WritableSignal<number>`. The same goes for a writable signal inside another type, such as `Promise<WritableSignal<number>>`.
- Whether a method gives out the state of the service or makes something new. `createForm(): ResourceRef<Form>` is reported too. Let it return the `asReadonly()` of the resource, with the return type `Resource<Form>`, or turn the rule off for that line.
- A signal that comes from a function of your own (`createCount()`), from a local variable of a method, or from a ternary, when no type is written down.
- A field without a type that only the constructor sets.
- Angular names that another package exports again.
- A class that inherits the member from a class without a decorator.

## Valid examples

```ts
import { Service, signal } from '@angular/core';
import type { Signal } from '@angular/core';

@Service()
export class CounterService {
  private readonly current = signal(0);

  public readonly count: Signal<number> = this.current.asReadonly();

  public add(): void {
    this.current.update((count) => count + 1);
  }
}
```

## Invalid examples

```ts
import { Service, resource, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';

@Service()
export class CounterService {
  private readonly current = signal(0);

  public readonly count = signal(0);

  public readonly verses = resource({ loader: () => loadVerses() });

  public get total(): WritableSignal<number> {
    return this.current;
  }
}
```

`count`, `verses` and `total` are reported.

The named `noPublicWritableSignalRule` export is for composed plugin registries.
