# @lint-suite/eslint-no-inner-function

An ESLint rule that reports a named function inside another function when it can stand outside. Inside, it can read everything around it, so you must read the whole outer function to know what it needs, and you cannot test it alone. Outside, its parameters say what it needs.

## Compatibility

Requires ESLint `^10.17.0` and TypeScript `>=6.0.3 <6.1.0`. The package is built and tested with Node.js 24.

## Installation

```sh
pnpm add -D @lint-suite/eslint-no-inner-function eslint@^10.17.0 typescript@~6.0.3 typescript-eslint@^8.69.0
```

## Configuration

The plugin does not configure a parser. This flat config parses TypeScript files and turns the rule off in test code, where a helper often stands inside the test that uses it:

```js
import plugin from '@lint-suite/eslint-no-inner-function';
import tseslint from 'typescript-eslint';

export default [
  {
    files: ['**/*.ts'],
    ignores: [
      '**/*.{spec,test,e2e,e2e-spec,bench,suite,stories,story,stub,mock}.*',
      '**/{test,tests,testing,e2e,*-e2e,__tests__,__mocks__,fixtures,stubs,mocks}/**'
    ],
    languageOptions: { parser: tseslint.parser },
    plugins: { 'no-inner-function': plugin },
    rules: { 'no-inner-function/no-inner-function': 'error' }
  }
];
```

The rule itself also skips the folders of the second glob, matched below the workspace root: the globs of a config inside `apps/shop-e2e/` start at that folder, so they cannot match its name. The rule does not look at file names, so the first glob stays necessary. The `typescript` preset of `lint-suite` turns the rule on and leaves out files that match the same globs.

The rule needs no type information and has no options.

## What it checks

The rule checks a function declaration, and an arrow function or a function expression that is directly the value of a variable, when another function, method, constructor or callback stands around it.

It does not check inline callbacks such as `map((order) => order.id)`, methods, returned functions, default values, a function in a call such as `memo(() => ...)`, and a name that gets another value later.

An outer value is a variable, a parameter, a function or a class that is declared around the function, but not at the top of the module. Imports, globals and names at the top of the module are no outer values.

| The inner function                                                                                          | Result                                                        |
| ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| uses `this`, `super`, `new.target` or `arguments` from around it, or a `#private` name of a class around it | Allowed                                                       |
| has a property of its own, such as `handler.calls`                                                          | Allowed, since all calls of the outer function would share it |
| uses nothing from around it, also when it is passed on as a callback                                        | Reported: move it out                                         |
| uses an outer variable that changes after its declaration                                                   | Allowed, since an argument would be an old copy               |
| uses another inner function, a function around it, or a class or an enum that is declared in a function     | Allowed, until what it uses has moved out                     |
| uses an outer value only in a type, such as `typeof rate`, or uses a local type that needs an outer value   | Allowed, since an argument cannot replace it                  |
| uses outer values, and is passed on, returned or never used                                                 | Allowed, since the caller decides the arguments               |
| uses an outer value, and is called in the same function before that value is declared                       | Allowed, since the call cannot pass the value yet             |
| would have more than 4 parameters, its own and the outer values together                                    | Allowed, since `max-params` of `lint-suite` allows 4          |
| uses outer values, and is only called                                                                       | Reported: move it out and pass the outer values               |
| uses only types from around it, and is only called                                                          | Reported: move it out with a type parameter or the type       |

The first row that fits decides. The type of the variable counts as a part of the function: in `const pick: (item: T) => boolean = ...` the function uses `T`.

When the function uses a local type, move the type out together with the function.

When one function moves out, the rule can report the next one: a function that used it no longer needs anything from around it. Run the rule again until it reports nothing.

The rule makes visible what a function needs. It does not prove that the function is pure: a function that changes an object it gets as an argument is still not pure.

## Valid example

```ts
const withTax = (price: number, rate: number): number => price * (1 + rate);

const total = (prices: number[], rate: number): number => {
  let sum = 0;

  for (const price of prices) sum += withTax(price, rate);

  return sum;
};
```

## Invalid example

```ts
const total = (prices: number[], rate: number): number => {
  const withTax = (price: number): number => price * (1 + rate);
  let sum = 0;

  for (const price of prices) sum += withTax(price);

  return sum;
};
```

The rule has no autofix, because a moved function can have the same name as something else in the module.

## Known limits

Some functions have to stay inside although the rule reports them. Use a disable comment with a reason:

- A handler that has to be a new function for each call of the outer function. `addEventListener()`, `removeEventListener()` and a `Set` compare functions: outside there is only one, so a second registration does nothing, and one removal removes it for all.
- A function that uses a TypeScript `private` or `protected` member of the class around it through another object, such as `other.total`, a private static member, or a private constructor. Outside the class that does not compile. A `#private` name is no problem: the rule knows it.
- A function inside a callback that is sent somewhere else as text, such as the callback of `page.evaluate()` or `executeScript()`. There it cannot call a function outside the callback.
- A function that gets its own state from `Object.assign()`, such as `Object.assign(count, { calls: 0 })`. Outside, all calls share that state. The rule does see `count.calls = 0`.

The named `noInnerFunctionRule` export is for composed plugin registries.
