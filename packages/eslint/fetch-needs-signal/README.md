# @lint-suite/eslint-fetch-needs-signal

An ESLint rule for code that calls other servers. It reports a `fetch()` call without a `signal`. When the other server does not answer, such a call keeps waiting, and so does everything that waits for it.

## Compatibility

Requires ESLint `^10.17.0` and TypeScript `>=6.0.3 <6.1.0`. The package is built and tested with Node.js 24.

## Installation

```sh
pnpm add -D @lint-suite/eslint-fetch-needs-signal eslint@^10.17.0 typescript@~6.0.3 typescript-eslint@^8.69.0
```

## Configuration

The plugin does not configure a parser. This flat config parses the TypeScript examples below:

```js
import plugin from '@lint-suite/eslint-fetch-needs-signal';
import tseslint from 'typescript-eslint';

export default [
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    plugins: { 'fetch-needs-signal': plugin },
    rules: { 'fetch-needs-signal/fetch-needs-signal': 'error' }
  }
];
```

## Options

This rule has no options and needs no type information.

## What it reports

The rule looks at the global `fetch` and at `globalThis.fetch`. A function with the name `fetch` that the file declares or imports is ignored.

It reads options that stand in the call and options in a `const` of the same file, also through a spread. It reports only when it can see that there is no `signal`:

| Options                                                       | Result   |
| ------------------------------------------------------------- | -------- |
| none, or an object without `signal`                           | reported |
| a `const` in the same file without `signal`                   | reported |
| an object with `signal`                                       | fine     |
| a parameter, an import, a `let` or the result of a call       | fine     |
| a `const` that the file changes or passes to another function | fine     |
| an object that spreads one of these, or with a computed key   | fine     |

The first argument can be a `Request` with its own signal, so the rule reports only when that argument is clearly a URL:

| First argument                                                                                                            | Result   |
| ------------------------------------------------------------------------------------------------------------------------- | -------- |
| a string, a template, a sum such as `base + path`, or `new URL()`                                                         | reported |
| a `const` in the same file with one of these                                                                              | reported |
| a variable with the type `string` or `URL`                                                                                | reported |
| a name that ends in `url`, `uri`, `href` or `endpoint`, such as `orderUrl(id)`, but not `requestFromUrl(url)`             | reported |
| `String(value)` or `value.toString()`                                                                                     | reported |
| `new Request(input, options)`, or a `const` with it, when both arguments show no signal; a copied `Request` keeps its own | reported |
| anything else, such as `fetch(input)`, `fetch(this.input)` or `fetch(isCached ? request : url)`                           | fine     |

## How to fix a report

Give the request a time limit:

```ts
await fetch(url, { signal: AbortSignal.timeout(5000) });
```

To also stop when the caller gives up, join two signals:

```ts
await fetch(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(5000)]) });
```

There is no autofix, because only you know how long the request may take.

## Known limits

These are not reported:

- Options from a parameter or an import, although they may have no `signal`.
- A URL that does not look like one, for example a parameter `input` without a type.
- A `const` that stands below the call in the file.
- `signal: undefined`.
- `window.fetch(url)`, `self.fetch(url)` and a cast such as `(fetch as Loader)(url)`. Of the member calls, only `globalThis.fetch(url)` is checked.
- A `fetch` that was imported, for example from `undici`, or stored under another name.

This is reported although it may be fine: a `Request` whose name ends in `url`, `uri`, `href` or `endpoint`, when the variable has no type annotation of its own.

## Examples

Each snippet below is checked by this rule alone, not by an entire ESLint configuration.

### Valid examples

#### 1. A time limit

```ts
await fetch(url, { signal: AbortSignal.timeout(5000) });
```

#### 2. Shared options with a signal

```ts
const options = { method: 'POST', signal: controller.signal };

await fetch(url, options);
```

#### 3. Options from the caller

```ts
const load = async (options: RequestInit): Promise<Response> => fetch(url, options);
```

#### 4. A request with its own signal

```ts
await fetch(new Request(url, { signal: controller.signal }));
```

### Invalid examples

#### 1. No options

```ts
await fetch(url);
```

#### 2. Options without a signal

```ts
await fetch(url, { method: 'POST', body });
```

#### 3. Shared options without a signal

```ts
const shared = { headers };

await fetch(url, { ...shared, method: 'POST' });
```

The named `fetchNeedsSignalRule` export is for composed plugin registries.
