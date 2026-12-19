# TypeScript

<!-- Generated file. Edit the examples in shared/rule-docs/src/examples, then run: node --conditions=development shared/rule-docs/src/build-rule-docs.ts -->

This preset checks TypeScript files: `.ts`, `.tsx`, `.cts` and `.mts`.

- [Rules added by lint-suite](#rules-added-by-lint-suite)
- [From @eslint/js `recommended`](#from-eslintjs-recommended)
- [From typescript-eslint `recommended`](#from-typescript-eslint-recommended)

## Rules added by lint-suite

### `@typescript-eslint/adjacent-overload-signatures`

Keep all overloads of one function or method next to each other, so that none of them is overlooked.

**Error**

**Wrong**

```ts
export type OrderApi = {
  find(id: number): Order;
  remove(id: number): void;
  find(ids: number[]): Order[];
};

type Order = { readonly id: number };
```

**Right**

```ts
export type OrderApi = {
  find(id: number): Order;
  find(ids: number[]): Order[];
  remove(id: number): void;
};

type Order = { readonly id: number };
```

[Rule documentation](https://typescript-eslint.io/rules/adjacent-overload-signatures/)

### `@typescript-eslint/await-thenable`

Use `await` only on a promise. Remove it from other values, or call the function that returns the promise.

**Error**

**Wrong**

```ts
const addTax = (price: number): number => price * 1.2;

export const total = await addTax(100);
```

**Right**

```ts
const addTax = (price: number): number => price * 1.2;

export const total = addTax(100);
```

[Rule documentation](https://typescript-eslint.io/rules/await-thenable/)

### `@typescript-eslint/consistent-type-assertions`

Do not use `as` or `<Type>` to give a value another type, because TypeScript then does not check it. Declare the type of the variable or check the value. `as const` is allowed.

**Error**

Off in `*.spec.ts`, `*.stories.ts`, `*.e2e.ts`

**Options**

```json
[
  {
    "assertionStyle": "never"
  }
]
```

**Wrong**

```ts
type LoginForm = { readonly email: string; readonly password: string };

export const form = { email: '' } as LoginForm;
```

**Right**

```ts
type LoginForm = { readonly email: string; readonly password: string };

export const form: LoginForm = { email: '', password: '' };
```

Wrong hides that `password` is missing.

[Rule documentation](https://typescript-eslint.io/rules/consistent-type-assertions/)

### `@typescript-eslint/consistent-type-definitions`

Describe objects with `type`, not with `interface`.

**Error**

**Options**

```json
[
  "type"
]
```

**Wrong**

```ts
export interface Product {
  readonly name: string;
  readonly price: number;
}
```

**Right**

```ts
export type Product = {
  readonly name: string;
  readonly price: number;
};
```

[Rule documentation](https://typescript-eslint.io/rules/consistent-type-definitions/)

### `@typescript-eslint/consistent-type-imports`

Import types in their own `import type` line. It is removed from the built code, so it never loads a file.

**Error**

**Options**

```json
[
  {
    "prefer": "type-imports",
    "fixStyle": "separate-type-imports"
  }
]
```

**Wrong**

```ts
import { Observable, of } from 'rxjs';

export const prices: Observable<number> = of(10, 20);
```

**Right**

```ts
import type { Observable } from 'rxjs';
import { of } from 'rxjs';

export const prices: Observable<number> = of(10, 20);
```

[Rule documentation](https://typescript-eslint.io/rules/consistent-type-imports/)

### `@typescript-eslint/dot-notation`

Read a property with a dot, not with brackets and quotes. Use brackets only for names that do not work with a dot, such as `content-type`.

**Error**

**Wrong**

```ts
const user = { name: 'Ada' };

console.warn(user['name']);
```

**Right**

```ts
const user = { name: 'Ada' };

console.warn(user.name);
```

[Rule documentation](https://typescript-eslint.io/rules/dot-notation/)

### `@typescript-eslint/explicit-function-return-type`

Write the return type of every function and method. A change in the body can then not change the type without an error.

**Error**

**Wrong**

```ts
const withTax = (price: number) => price * 1.2;

console.warn(withTax(100));
```

**Right**

```ts
const withTax = (price: number): number => price * 1.2;

console.warn(withTax(100));
```

[Rule documentation](https://typescript-eslint.io/rules/explicit-function-return-type/)

### `@typescript-eslint/explicit-module-boundary-types`

Write the parameter types and the return type of every exported function and public method, and do not use `any` for a parameter.

**Error**

**Wrong**

```ts
export const priceLabel = (price: any): string => `${price} EUR`;
```

**Right**

```ts
export const priceLabel = (price: number): string => `${price} EUR`;
```

[Rule documentation](https://typescript-eslint.io/rules/explicit-module-boundary-types/)

### `@typescript-eslint/naming-convention`

Write variables, functions and parameters in `camelCase` and types in `PascalCase`. Constants may also be in `UPPER_CASE`, and properties in `PascalCase` or `snake_case`.

**Error**

Off in `*.stories.ts`

**Options**

See [`packages/lint-suite/src/lib/typescript-consistency.ts`](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/lint-suite/src/lib/typescript-consistency.ts)

**Wrong**

```ts
type order_line = { readonly price: number };

export const Line_total = (line: order_line): number => line.price;
```

**Right**

```ts
type OrderLine = { readonly price: number };

export const lineTotal = (line: OrderLine): number => line.price;
```

[Rule documentation](https://typescript-eslint.io/rules/naming-convention/)

### `@typescript-eslint/no-array-delete`

Remove array items with `splice`, not with `delete`. `delete` leaves an empty place and does not change the length.

**Error**

**Wrong**

```ts
const cart = ['apple', 'bread', 'milk'];

delete cart[1];
```

**Right**

```ts
const cart = ['apple', 'bread', 'milk'];

cart.splice(1, 1);
```

[Rule documentation](https://typescript-eslint.io/rules/no-array-delete/)

### `@typescript-eslint/no-confusing-void-expression`

Do not return or store the result of a function that returns nothing. Call it in a line of its own.

**Error**

**Options**

```json
[
  {
    "ignoreArrowShorthand": true,
    "ignoreVoidOperator": true
  }
]
```

**Wrong**

```ts
export const submit = (email: string): void => {
  if (email === '') return console.warn('Enter an email address');

  console.warn('Saved');
};
```

**Right**

```ts
export const submit = (email: string): void => {
  if (email === '') {
    console.warn('Enter an email address');

    return;
  }

  console.warn('Saved');
};
```

A short arrow function such as `() => console.warn(email)` is allowed.

[Rule documentation](https://typescript-eslint.io/rules/no-confusing-void-expression/)

### `@typescript-eslint/no-dynamic-delete`

Do not use `delete` with a key that is only known when the code runs. Use a `Map` for data whose keys come and go.

**Error**

**Wrong**

```ts
const cart: Record<string, number> = { apple: 2, bread: 1 };

export const removeItem = (name: string): void => {
  delete cart[name];
};
```

**Right**

```ts
const cart = new Map([
  ['apple', 2],
  ['bread', 1]
]);

export const removeItem = (name: string): void => {
  cart.delete(name);
};
```

[Rule documentation](https://typescript-eslint.io/rules/no-dynamic-delete/)

### `@typescript-eslint/no-empty-function`

Do not leave the body of a function empty. It is often unfinished code or hides an error.

**Error**

Off in `*.spec.ts`, `*.e2e.ts`

**Wrong**

```ts
const saveDraft = async (): Promise<Response> => fetch('/draft');

await saveDraft().catch(() => {});
```

**Right**

```ts
const saveDraft = async (): Promise<Response> => fetch('/draft');

await saveDraft().catch((error: unknown) => {
  console.error('The draft was not saved', error);
});
```

If the function must stay empty, write a comment in its body that says why. The rule accepts that.

[Rule documentation](https://typescript-eslint.io/rules/no-empty-function/)

### `@typescript-eslint/no-extraneous-class`

Do not write a class that has only static members or no members at all. Export functions and constants instead.

**Error**

Off in `*.action.ts`, `*.actions.ts`

**Options**

```json
[
  {
    "allowWithDecorator": true
  }
]
```

**Wrong**

```ts
export class PriceUtils {
  public static withTax(price: number): number {
    return price * 1.2;
  }
}
```

**Right**

```ts
export const withTax = (price: number): number => {
  return price * 1.2;
};
```

Classes with a decorator, such as Angular components, are allowed.

[Rule documentation](https://typescript-eslint.io/rules/no-extraneous-class/)

### `@typescript-eslint/no-floating-promises`

Use `await` on every promise, or handle its error with `.catch()`. Otherwise an error in it is lost and the code runs on too early.

**Error**

**Options**

```json
[
  {
    "ignoreVoid": true
  }
]
```

**Wrong**

```ts
const saveOrder = async (): Promise<Response> => fetch('/orders');

saveOrder();
```

**Right**

```ts
const saveOrder = async (): Promise<Response> => fetch('/orders');

await saveOrder();
```

If you do not want to wait for the promise, write `void saveOrder();`.

[Rule documentation](https://typescript-eslint.io/rules/no-floating-promises/)

### `@typescript-eslint/no-generated-empty-object-type`

Do not build a type that has no properties left, for example with `Omit` or `Pick`. The result is `{}`, which accepts almost every value.

**Error**

**Wrong**

```ts
type User = {
  readonly id: number;
  readonly name: string;
};

export type NewUser = Omit<User, 'id' | 'name'>;
```

**Right**

```ts
type User = {
  readonly id: number;
  readonly name: string;
};

export type NewUser = Omit<User, 'id'>;
```

[Rule documentation](https://typescript-eslint.io/rules/no-generated-empty-object-type/)

### `@typescript-eslint/no-inferrable-types`

Leave out the type of a variable or parameter that starts with a number, text or boolean. TypeScript reads it from the value.

**Warning**

Off in `*.stub.ts`

**Wrong**

```ts
export const pageSize: number = 20;
```

**Right**

```ts
export const pageSize = 20;
```

[Rule documentation](https://typescript-eslint.io/rules/no-inferrable-types/)

### `@typescript-eslint/no-invalid-void-type`

Use `void` only as a return type or as a type argument such as `Promise<void>`. For a value that can be missing, use `undefined`.

**Error**

**Wrong**

```ts
export type SearchState = {
  readonly query: string | void;
};
```

**Right**

```ts
export type SearchState = {
  readonly query: string | undefined;
};
```

[Rule documentation](https://typescript-eslint.io/rules/no-invalid-void-type/)

### `@typescript-eslint/no-misused-promises`

Do not pass an `async` function where nobody waits for its promise, such as `forEach`, and do not use a promise as a condition.

**Warning**

**Wrong**

```ts
const sendInvoice = async (id: number): Promise<Response> => {
  return fetch(`/invoices/${id}`);
};

[1, 2].forEach(async (id) => {
  await sendInvoice(id);
});
```

**Right**

```ts
const sendInvoice = async (id: number): Promise<Response> => {
  return fetch(`/invoices/${id}`);
};

for (const id of [1, 2]) {
  await sendInvoice(id);
}
```

A promise in an `if` without `await` is always true, also when it resolves to `false`.

[Rule documentation](https://typescript-eslint.io/rules/no-misused-promises/)

### `@typescript-eslint/no-non-null-asserted-nullish-coalescing`

Remove the `!` before `??`. The `!` says that the value is never missing, and `??` is there for a missing value.

**Error**

**Wrong**

```ts
type User = { readonly nickname?: string };

export const nameOf = (user: User): string => user.nickname! ?? 'Guest';
```

**Right**

```ts
type User = { readonly nickname?: string };

export const nameOf = (user: User): string => user.nickname ?? 'Guest';
```

[Rule documentation](https://typescript-eslint.io/rules/no-non-null-asserted-nullish-coalescing/)

### `@typescript-eslint/no-non-null-assertion`

Do not use `!` to say that a value is never `null` or `undefined`. Handle the missing value, for example with `?.`, `??` or an `if`.

**Error**

**Wrong**

```ts
document.querySelector('form')!.reset();
```

**Right**

```ts
document.querySelector('form')?.reset();
```

[Rule documentation](https://typescript-eslint.io/rules/no-non-null-assertion/)

### `@typescript-eslint/no-shadow`

Do not give a variable or parameter the name of one from an outer scope. Choose another name, so that it is clear which one is used.

**Error**

**Wrong**

```ts
const price = 100;

export const withTax = (price: number): number => price * 1.2;

console.warn(withTax(price));
```

**Right**

```ts
const price = 100;

export const withTax = (netPrice: number): number => netPrice * 1.2;

console.warn(withTax(price));
```

[Rule documentation](https://typescript-eslint.io/rules/no-shadow/)

### `@typescript-eslint/no-unnecessary-condition`

Remove a check whose result is always the same for the type of the value. If the value can really be missing, correct its type instead.

**Error**

**Wrong**

```ts
type User = { readonly name: string };

export const nameOf = (user: User): string => user.name ?? 'Guest';
```

**Right**

```ts
type User = { readonly name: string };

export const nameOf = (user: User): string => user.name;
```

[Rule documentation](https://typescript-eslint.io/rules/no-unnecessary-condition/)

### `@typescript-eslint/no-unsafe-argument`

Do not pass a value of type `any` to a function, because TypeScript then accepts it for every parameter type. Check the value first.

**Error**

**Wrong**

```ts
const setTheme = (theme: string): void => {
  document.body.className = theme;
};

setTheme(JSON.parse('"dark"'));
```

**Right**

```ts
const setTheme = (theme: string): void => {
  document.body.className = theme;
};

const theme: unknown = JSON.parse('"dark"');

if (typeof theme === 'string') setTheme(theme);
```

[Rule documentation](https://typescript-eslint.io/rules/no-unsafe-argument/)

### `@typescript-eslint/no-unsafe-assignment`

Do not store a value of type `any` in a variable or property, because TypeScript stops checking it. Give the variable the type `unknown` and check the value before you use it.

**Error**

**Wrong**

```ts
const settings = JSON.parse('{ "theme": "dark" }');

console.warn(settings);
```

**Right**

```ts
const settings: unknown = JSON.parse('{ "theme": "dark" }');

console.warn(settings);
```

`JSON.parse` and `response.json()` return `any`.

[Rule documentation](https://typescript-eslint.io/rules/no-unsafe-assignment/)

### `@typescript-eslint/no-unsafe-call`

Do not call a value of type `any`, because TypeScript cannot check that it is a function or that the arguments fit. Give it a function type.

**Error**

**Wrong**

```ts
declare const trackEvent: any;

trackEvent('checkout');
```

**Right**

```ts
declare const trackEvent: (name: string) => void;

trackEvent('checkout');
```

[Rule documentation](https://typescript-eslint.io/rules/no-unsafe-call/)

### `@typescript-eslint/no-unsafe-enum-assignment`

Where an enum is expected, use a member of that enum, not its number or text.

**Error**

**Wrong**

```ts
import { ChangeDetectionStrategy } from '@angular/core';

export const strategy: ChangeDetectionStrategy = 0;
```

**Right**

```ts
import { ChangeDetectionStrategy } from '@angular/core';

export const strategy: ChangeDetectionStrategy = ChangeDetectionStrategy.OnPush;
```

This is for enums from packages. The preset does not allow enums in your own code.

[Rule documentation](https://typescript-eslint.io/rules/no-unsafe-enum-assignment/)

### `@typescript-eslint/no-unsafe-member-access`

Do not read a property of a value of type `any`, because TypeScript cannot check that the property exists. Use `unknown` and check for the property first.

**Error**

**Wrong**

```ts
const settings = JSON.parse('{ "theme": "dark" }');

console.warn(settings.theme);
```

**Right**

```ts
const settings: unknown = JSON.parse('{ "theme": "dark" }');
const isObject = typeof settings === 'object' && settings !== null;

if (isObject && 'theme' in settings) console.warn(settings.theme);
```

[Rule documentation](https://typescript-eslint.io/rules/no-unsafe-member-access/)

### `@typescript-eslint/no-unsafe-return`

Do not return a value of type `any`, because TypeScript then trusts the return type without a check. Check the value before you return it.

**Error**

**Wrong**

```ts
export const readTheme = (text: string): string => {
  return JSON.parse(text);
};
```

**Right**

```ts
export const readTheme = (text: string): string => {
  const theme: unknown = JSON.parse(text);

  return typeof theme === 'string' ? theme : 'light';
};
```

[Rule documentation](https://typescript-eslint.io/rules/no-unsafe-return/)

### `@typescript-eslint/no-use-before-define`

Define variables, functions, classes and types above the code that uses them. A `const` that is read too early throws an error.

**Error**

**Wrong**

```ts
export const withTax = (price: number): number => price * TAX;

const TAX = 1.2;
```

**Right**

```ts
const TAX = 1.2;

export const withTax = (price: number): number => price * TAX;
```

[Rule documentation](https://typescript-eslint.io/rules/no-use-before-define/)

### `@typescript-eslint/no-useless-constructor`

Remove a constructor that does nothing, or only passes its parameters on to `super`. The class works the same without it.

**Error**

**Wrong**

```ts
export class Cart {
  public readonly items: string[] = [];

  public constructor() {}
}
```

**Right**

```ts
export class Cart {
  public readonly items: string[] = [];
}
```

[Rule documentation](https://typescript-eslint.io/rules/no-useless-constructor/)

### `@typescript-eslint/only-throw-error`

Throw an `Error` object, not text or another value. Only an `Error` has a stack trace that shows where it came from.

**Error**

**Wrong**

```ts
export const checkCart = (items: string[]): void => {
  if (items.length === 0) throw 'The cart is empty';
};
```

**Right**

```ts
export const checkCart = (items: string[]): void => {
  if (items.length === 0) throw new Error('The cart is empty');
};
```

[Rule documentation](https://typescript-eslint.io/rules/only-throw-error/)

### `@typescript-eslint/parameter-properties`

Declare class fields in the class body and assign them in the constructor. Do not write `private`, `public`, `protected` or `readonly` before a constructor parameter.

**Error**

Off in `*.action.ts`, `*.actions.ts`

**Wrong**

```ts
export class PriceLabel {
  public constructor(private readonly currency: string) {}

  public format(price: number): string {
    return `${price} ${this.currency}`;
  }
}
```

**Right**

```ts
export class PriceLabel {
  private readonly currency: string;

  public constructor(currency: string) {
    this.currency = currency;
  }

  public format(price: number): string {
    return `${price} ${this.currency}`;
  }
}
```

Tools that only remove the types, such as Node.js, cannot run the code in Wrong.

[Rule documentation](https://typescript-eslint.io/rules/parameter-properties/)

### `@typescript-eslint/prefer-find`

Use `find()` to get the first match, not `filter()` with `[0]`. `find()` stops at the first match.

**Error**

**Wrong**

```ts
const prices = [5, 20, 80];

export const firstHighPrice = prices.filter((price) => price > 10)[0];
```

**Right**

```ts
const prices = [5, 20, 80];

export const firstHighPrice = prices.find((price) => price > 10);
```

[Rule documentation](https://typescript-eslint.io/rules/prefer-find/)

### `@typescript-eslint/prefer-for-of`

Use a `for-of` loop when the index is only used to read the item.

**Error**

**Wrong**

```ts
const names = ['Ada', 'Grace'];

for (let index = 0; index < names.length; index++) {
  console.warn(names[index]);
}
```

**Right**

```ts
const names = ['Ada', 'Grace'];

for (const name of names) {
  console.warn(name);
}
```

[Rule documentation](https://typescript-eslint.io/rules/prefer-for-of/)

### `@typescript-eslint/prefer-includes`

Use `includes()` to check if a text or an array contains a value, instead of comparing `indexOf()` with `-1`.

**Error**

**Wrong**

```ts
const roles = ['editor', 'admin'];

export const isAdmin = roles.indexOf('admin') !== -1;
```

**Right**

```ts
const roles = ['editor', 'admin'];

export const isAdmin = roles.includes('admin');
```

[Rule documentation](https://typescript-eslint.io/rules/prefer-includes/)

### `@typescript-eslint/prefer-nullish-coalescing`

Use `??` instead of `||` for a default value. `||` also replaces `0`, `false` and empty text.

**Error**

**Wrong**

```ts
type ListOptions = { readonly limit?: number };

export const limitOf = ({ limit }: ListOptions): number => limit || 10;
```

**Right**

```ts
type ListOptions = { readonly limit?: number };

export const limitOf = ({ limit }: ListOptions): number => limit ?? 10;
```

With a `limit` of `0`, Wrong returns `10` and Right returns `0`.

[Rule documentation](https://typescript-eslint.io/rules/prefer-nullish-coalescing/)

### `@typescript-eslint/prefer-optional-chain`

Use `?.` to read a property of a value that can be missing, instead of checking the value with `&&` first.

**Error**

**Wrong**

```ts
type Address = { readonly city: string };

export const isLocal = (address?: Address): boolean => {
  return address !== undefined && address.city === 'Berlin';
};
```

**Right**

```ts
type Address = { readonly city: string };

export const isLocal = (address?: Address): boolean => {
  return address?.city === 'Berlin';
};
```

[Rule documentation](https://typescript-eslint.io/rules/prefer-optional-chain/)

### `@typescript-eslint/prefer-readonly`

Add `readonly` to a private member that gets its value only where it is declared or in the constructor.

**Error**

**Wrong**

```ts
export class OrderApi {
  private baseUrl = '/api/orders';

  public urlOf(id: number): string {
    return `${this.baseUrl}/${id}`;
  }
}
```

**Right**

```ts
export class OrderApi {
  private readonly baseUrl = '/api/orders';

  public urlOf(id: number): string {
    return `${this.baseUrl}/${id}`;
  }
}
```

[Rule documentation](https://typescript-eslint.io/rules/prefer-readonly/)

### `@typescript-eslint/prefer-regexp-exec`

Use `exec()` of the regular expression instead of `match()` of the text when you need one match. The result is the same.

**Error**

**Wrong**

```ts
export const yearOf = (date: string): string | undefined => {
  return date.match(/\d{4}/)?.[0];
};
```

**Right**

```ts
export const yearOf = (date: string): string | undefined => {
  return /\d{4}/.exec(date)?.[0];
};
```

`match()` with the `g` flag is allowed, because it returns all matches.

[Rule documentation](https://typescript-eslint.io/rules/prefer-regexp-exec/)

### `@typescript-eslint/prefer-string-starts-ends-with`

Use `startsWith()` and `endsWith()` to check the start or end of a text, instead of an index, `slice()` or a regular expression.

**Error**

**Wrong**

```ts
export const isSecure = (url: string): boolean => /^https:/.test(url);
```

**Right**

```ts
export const isSecure = (url: string): boolean => url.startsWith('https:');
```

[Rule documentation](https://typescript-eslint.io/rules/prefer-string-starts-ends-with/)

### `@typescript-eslint/promise-function-async`

Add `async` to every function that returns a promise. Every error then arrives as a rejected promise, never as a direct throw.

**Error**

**Wrong**

```ts
export const loadOrders = (): Promise<Response> => fetch('/orders');
```

**Right**

```ts
export const loadOrders = async (): Promise<Response> => fetch('/orders');
```

[Rule documentation](https://typescript-eslint.io/rules/promise-function-async/)

### `@typescript-eslint/require-await`

Remove `async` from a function that does not use `await`, or add the missing `await`.

**Error**

**Wrong**

```ts
export const readTheme = async (): Promise<string> => {
  return localStorage.getItem('theme') ?? 'light';
};
```

**Right**

```ts
export const readTheme = (): string => {
  return localStorage.getItem('theme') ?? 'light';
};
```

[Rule documentation](https://typescript-eslint.io/rules/require-await/)

### `@typescript-eslint/restrict-plus-operands`

Use `+` only with numbers and text, not with objects or arrays. An object is added as the text `[object Object]`.

**Error**

**Wrong**

```ts
type Price = { readonly amount: number };

export const label = (price: Price): string => price + ' EUR';
```

**Right**

```ts
type Price = { readonly amount: number };

export const label = (price: Price): string => price.amount + ' EUR';
```

[Rule documentation](https://typescript-eslint.io/rules/restrict-plus-operands/)

### `@typescript-eslint/restrict-template-expressions`

Do not put objects or arrays into a template literal, because an object is printed as `[object Object]`. Use one of its properties or turn it into text first.

**Error**

**Options**

```json
[
  {
    "allowNumber": true,
    "allowBoolean": true
  }
]
```

**Wrong**

```ts
type User = { readonly name: string };

export const greet = (user: User): string => `Hello ${user}`;
```

**Right**

```ts
type User = { readonly name: string };

export const greet = (user: User): string => `Hello ${user.name}`;
```

[Rule documentation](https://typescript-eslint.io/rules/restrict-template-expressions/)

### `@typescript-eslint/return-await`

Write `return await` for a promise inside `try`, so that `catch` gets its error. Outside `try` and `catch`, return the promise without `await`.

**Error**

**Options**

```json
[
  "in-try-catch"
]
```

**Wrong**

```ts
export const loadOrders = async (): Promise<Response> => {
  try {
    return fetch('/orders');
  } catch {
    return Response.json([]);
  }
};
```

**Right**

```ts
export const loadOrders = async (): Promise<Response> => {
  try {
    return await fetch('/orders');
  } catch {
    return Response.json([]);
  }
};
```

[Rule documentation](https://typescript-eslint.io/rules/return-await/)

### `@typescript-eslint/switch-exhaustiveness-check`

Write a `case` for every value of the union type in a `switch`. A value that is added later is then reported here too.

**Error**

**Wrong**

```ts
type Status = 'open' | 'paid' | 'canceled';

export const logStatus = (status: Status): void => {
  switch (status) {
    case 'open':
      console.warn('Waiting for payment');
      break;
    case 'paid':
      console.warn('Ready to ship');
      break;
  }
};
```

**Right**

```ts
type Status = 'open' | 'paid' | 'canceled';

export const logStatus = (status: Status): void => {
  switch (status) {
    case 'open':
      console.warn('Waiting for payment');
      break;
    case 'paid':
      console.warn('Ready to ship');
      break;
    case 'canceled':
      console.warn('Nothing to do');
      break;
  }
};
```

[Rule documentation](https://typescript-eslint.io/rules/switch-exhaustiveness-check/)

### `@typescript-eslint/unified-signatures`

Merge overloads that differ in only one parameter into one signature with a union type or an optional parameter.

**Error**

**Wrong**

```ts
export type OrderApi = {
  remove(id: number): void;
  remove(id: string): void;
};
```

**Right**

```ts
export type OrderApi = {
  remove(id: number | string): void;
};
```

[Rule documentation](https://typescript-eslint.io/rules/unified-signatures/)

### `import-x/no-duplicates`

**Error**

[Full entry on the Base page](base.md#import-xno-duplicates)

### `import-x/no-self-import`

**Error**

[Full entry on the Base page](base.md#import-xno-self-import)

### `import-x/no-unresolved`

**Error**

[Full entry on the Base page](base.md#import-xno-unresolved)

## From @eslint/js `recommended`

### `for-direction`

**Error**

[Full entry on the JavaScript page](javascript.md#for-direction)

### `no-async-promise-executor`

**Error**

[Full entry on the JavaScript page](javascript.md#no-async-promise-executor)

### `no-case-declarations`

**Error**

[Full entry on the JavaScript page](javascript.md#no-case-declarations)

### `no-compare-neg-zero`

**Error**

[Full entry on the JavaScript page](javascript.md#no-compare-neg-zero)

### `no-cond-assign`

**Error**

[Full entry on the JavaScript page](javascript.md#no-cond-assign)

### `no-constant-binary-expression`

**Error**

[Full entry on the JavaScript page](javascript.md#no-constant-binary-expression)

### `no-constant-condition`

**Error**

[Full entry on the JavaScript page](javascript.md#no-constant-condition)

### `no-control-regex`

**Error**

[Full entry on the JavaScript page](javascript.md#no-control-regex)

### `no-debugger`

**Error**

[Full entry on the Base page](base.md#no-debugger)

### `no-delete-var`

**Error**

[Full entry on the JavaScript page](javascript.md#no-delete-var)

### `no-dupe-else-if`

**Error**

[Full entry on the JavaScript page](javascript.md#no-dupe-else-if)

### `no-duplicate-case`

**Error**

[Full entry on the JavaScript page](javascript.md#no-duplicate-case)

### `no-empty`

**Error**

[Full entry on the JavaScript page](javascript.md#no-empty)

### `no-empty-character-class`

**Error**

[Full entry on the JavaScript page](javascript.md#no-empty-character-class)

### `no-empty-pattern`

**Error**

[Full entry on the JavaScript page](javascript.md#no-empty-pattern)

### `no-empty-static-block`

**Error**

[Full entry on the JavaScript page](javascript.md#no-empty-static-block)

### `no-ex-assign`

**Error**

[Full entry on the JavaScript page](javascript.md#no-ex-assign)

### `no-extra-boolean-cast`

**Error**

[Full entry on the JavaScript page](javascript.md#no-extra-boolean-cast)

### `no-fallthrough`

**Error**

[Full entry on the JavaScript page](javascript.md#no-fallthrough)

### `no-global-assign`

**Error**

[Full entry on the JavaScript page](javascript.md#no-global-assign)

### `no-invalid-regexp`

**Error**

[Full entry on the JavaScript page](javascript.md#no-invalid-regexp)

### `no-irregular-whitespace`

**Error**

[Full entry on the JavaScript page](javascript.md#no-irregular-whitespace)

### `no-loss-of-precision`

**Error**

[Full entry on the JavaScript page](javascript.md#no-loss-of-precision)

### `no-misleading-character-class`

**Error**

[Full entry on the JavaScript page](javascript.md#no-misleading-character-class)

### `no-nonoctal-decimal-escape`

**Error**

[Full entry on the JavaScript page](javascript.md#no-nonoctal-decimal-escape)

### `no-octal`

**Error**

[Full entry on the JavaScript page](javascript.md#no-octal)

### `no-prototype-builtins`

**Error**

[Full entry on the JavaScript page](javascript.md#no-prototype-builtins)

### `no-regex-spaces`

**Error**

[Full entry on the JavaScript page](javascript.md#no-regex-spaces)

### `no-self-assign`

**Error**

[Full entry on the JavaScript page](javascript.md#no-self-assign)

### `no-shadow-restricted-names`

**Error**

[Full entry on the JavaScript page](javascript.md#no-shadow-restricted-names)

### `no-sparse-arrays`

**Error**

[Full entry on the JavaScript page](javascript.md#no-sparse-arrays)

### `no-unassigned-vars`

**Error**

[Full entry on the JavaScript page](javascript.md#no-unassigned-vars)

### `no-unexpected-multiline`

**Error**

[Full entry on the JavaScript page](javascript.md#no-unexpected-multiline)

### `no-unsafe-finally`

**Error**

[Full entry on the JavaScript page](javascript.md#no-unsafe-finally)

### `no-unsafe-optional-chaining`

**Error**

[Full entry on the JavaScript page](javascript.md#no-unsafe-optional-chaining)

### `no-unused-labels`

**Error**

[Full entry on the JavaScript page](javascript.md#no-unused-labels)

### `no-unused-private-class-members`

**Error**

[Full entry on the JavaScript page](javascript.md#no-unused-private-class-members)

### `no-useless-assignment`

**Error**

[Full entry on the Base page](base.md#no-useless-assignment)

### `no-useless-backreference`

**Error**

[Full entry on the JavaScript page](javascript.md#no-useless-backreference)

### `no-useless-catch`

**Error**

[Full entry on the JavaScript page](javascript.md#no-useless-catch)

### `no-useless-escape`

**Error**

[Full entry on the JavaScript page](javascript.md#no-useless-escape)

### `preserve-caught-error`

**Error**

[Full entry on the JavaScript page](javascript.md#preserve-caught-error)

### `require-yield`

**Error**

[Full entry on the JavaScript page](javascript.md#require-yield)

### `use-isnan`

**Error**

[Full entry on the JavaScript page](javascript.md#use-isnan)

### `valid-typeof`

**Error**

[Full entry on the JavaScript page](javascript.md#valid-typeof)

## From typescript-eslint `recommended`

### `no-var`

**Error**

[Full entry on the Base page](base.md#no-var)

### `prefer-const`

**Error**

[Full entry on the Base page](base.md#prefer-const)

### `prefer-rest-params`

**Error**

[Full entry on the JavaScript page](javascript.md#prefer-rest-params)

### `prefer-spread`

**Error**

[Full entry on the JavaScript page](javascript.md#prefer-spread)
