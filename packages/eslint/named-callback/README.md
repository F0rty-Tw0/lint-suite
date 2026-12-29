# @lint-suite/eslint-named-callback

An ESLint rule that reports a long inline callback. A function passed directly as an argument may have one statement in its body. A longer one moves to a named function above the call.

## Compatibility

Requires ESLint `^10.17.0` and TypeScript `>=6.0.3 <6.1.0`. The package is built and tested with Node.js 24.

## Installation

```sh
pnpm add -D @lint-suite/eslint-named-callback eslint@^10.17.0 typescript@~6.0.3 typescript-eslint@^8.69.0
```

## Configuration

The plugin does not configure a parser. This flat config parses TypeScript files and turns the rule off in test code, where long callbacks are normal:

```js
import plugin from '@lint-suite/eslint-named-callback';
import tseslint from 'typescript-eslint';

export default [
  {
    files: ['**/*.ts'],
    ignores: [
      '**/*.{spec,test,e2e,e2e-spec,bench,suite,stories,story,stub,mock}.*',
      '**/{test,tests,testing,e2e,*-e2e,__tests__,__mocks__,fixtures,stubs,mocks}/**'
    ],
    languageOptions: { parser: tseslint.parser },
    plugins: { 'named-callback': plugin },
    rules: { 'named-callback/named-callback': 'error' }
  }
];
```

The rule itself also skips the folders of the second glob, matched below the workspace root: the globs of a config inside `apps/shop-e2e/` start at that folder, so they cannot match its name. The rule does not look at file names, so the first glob stays necessary. The `typescript` preset of `lint-suite` will leave out files that match the same globs; no preset turns the rule on yet.

## Options

| Option          | Type       | Default   | Meaning                                         |
| --------------- | ---------- | --------- | ----------------------------------------------- |
| `ignoreCallees` | `string[]` | See below | Last names of callees that take a long callback |

The default list is `computed`, `effect`, `linkedSignal`, `afterNextRender`, `afterRenderEffect`, `Promise` and `Observable`.

A name matches the last part of the callee: `effect` covers `effect(...)` and `core.effect(...)`, but not `effect.run(...)`. A callee without a fixed name, such as `core[effect](...)`, is always checked.

A list that you give replaces the default, so repeat the default names that you want to keep:

```js
export default {
  rules: {
    'named-callback/named-callback': ['error', { ignoreCallees: ['computed', 'effect', 'Promise', 'transaction'] }]
  }
};
```

## What it checks

The rule checks each argument of a call or of `new`. It reports an arrow function or a function expression whose block body has more than one statement.

Only the top-level statements of the body count. An `if` that holds five statements is one statement, and a callback inside a callback is counted on its own.

A function inside an object or array argument is not reported, because it is not an argument itself.

Known limit: a long callback with a single expression or a single statement passes. The rule does not measure length.

## Valid example

```ts
const saveOrder = (order: Order): void => {
  validate(order);
  store.save(order);
};

orders.forEach(saveOrder);
orders.map((order) => order.id);
```

## Invalid example

```ts
orders.forEach((order) => {
  validate(order);
  store.save(order);
});
```

The rule has no autofix, because a name is a choice.

The named `namedCallbackRule` export is for composed plugin registries.
