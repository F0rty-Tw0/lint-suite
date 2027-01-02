# TypeScript

<!-- Generated file. Edit the examples in shared/rule-docs/src/examples, then run: pnpm exec nx run rule-docs:generate -->

This preset checks TypeScript files: `.ts`, `.tsx`, `.cts` and `.mts`.

- [Rules added by lint-suite](#rules-added-by-lint-suite)
- [From @eslint/js `recommended`](#from-eslintjs-recommended)
- [From typescript-eslint `recommended`](#from-typescript-eslint-recommended)

## Rules added by lint-suite

### `local/arrow-fits-line`

Keep the body of an arrow function without braces on one line. If it needs more lines, add braces and a `return`.

**Error**

**Wrong**

```ts
type Cart = { readonly itemCount: number; readonly hasAddress: boolean };

const canCheckOut = (cart: Cart): boolean =>
  cart.itemCount > 0 &&
  cart.hasAddress;
```

**Right**

```ts
type Cart = { readonly itemCount: number; readonly hasAddress: boolean };

const canCheckOut = (cart: Cart): boolean => {
  return cart.itemCount > 0 && cart.hasAddress;
};
```

An object in parentheses, `() => ({ … })`, may use several lines.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/arrow-fits-line)

### `local/call-result-name`

Give the result of a function call a name before you read a property from it. After `inject()`, name the service before any use.

**Error**

Off in `*.spec.ts`, `*.stub.ts`, `*.stories.ts`, `*.e2e.ts`

**Wrong**

```ts
type User = { readonly name: string };

declare const findUser: (id: number) => User;

export const userName = findUser(1).name;
```

**Right**

```ts
type User = { readonly name: string };

declare const findUser: (id: number) => User;

const user = findUser(1);

export const userName = user.name;
```

`const { name } = findUser(1)` is fine too, and so is a method call, `getItems().map(…)`. Instead of `inject(Device).isOnline`, write one field for `inject(Device)` and a second one that reads `this.device.isOnline`. An Angular signal may be read directly, `user().name`. ESLint knows signals by their type. Oxlint has no types, so it does not report `getData().name` or any other call without arguments, except `inject()`. The rule is off in test code.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/call-result-name#readme)

### `local/chain-fits-line`

Keep two or more chained calls on one line. If they do not fit, give the result of the first calls a name.

**Error**

**Wrong**

```ts
type User = { readonly name: string; readonly isActive: boolean };

declare const users: User[];

const names = users
  .filter((user) => user.isActive)
  .map((user) => user.name);
```

**Right**

```ts
type User = { readonly name: string; readonly isActive: boolean };

declare const users: User[];

const activeUsers = users.filter((user) => user.isActive);
const names = activeUsers.map((user) => user.name);
```

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/chain-fits-line#readme)

### `local/chain-receiver-name`

Give an expression in parentheses, an array or an object a name before you read a property or call a method on it.

**Error**

**Wrong**

```ts
type User = { readonly name: string; readonly nickname?: string };

const labelOf = (user: User): string => {
  return (user.nickname ?? user.name).toUpperCase();
};
```

**Right**

```ts
type User = { readonly name: string; readonly nickname?: string };

const labelOf = (user: User): string => {
  const displayName = user.nickname ?? user.name;

  return displayName.toUpperCase();
};
```

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/chain-receiver-name#readme)

### `local/explicit-accessibility`

Write `public`, `private` or `protected` in front of every class member, also the constructor.

**Error**

**Wrong**

```ts
class Cart {
  readonly items: string[] = [];

  add(item: string): void {
    this.items.push(item);
  }
}
```

**Right**

```ts
class Cart {
  private readonly items: string[] = [];

  public add(item: string): void {
    this.items.push(item);
  }
}
```

The automatic fix always writes `public`. Change it to `private` where nothing outside the class uses the member.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/explicit-accessibility#readme)

### `local/max-condition-operands`

Join at most 3 parts with `&&` or `||` in an `if`. Give some of them a name first.

**Error**

**Wrong**

```ts
type User = { readonly isActive: boolean; readonly isVerified: boolean };
type Cart = { readonly itemCount: number; readonly isLocked: boolean };

const errorOf = (user: User, cart: Cart): string | null => {
  if (user.isActive && user.isVerified && cart.itemCount > 0 && !cart.isLocked) return null;

  return 'You cannot check out yet';
};
```

**Right**

```ts
type User = { readonly isActive: boolean; readonly isVerified: boolean };
type Cart = { readonly itemCount: number; readonly isLocked: boolean };

const errorOf = (user: User, cart: Cart): string | null => {
  const isUserReady = user.isActive && user.isVerified;
  const isCartReady = cart.itemCount > 0 && !cart.isLocked;

  if (isUserReady && isCartReady) return null;

  return 'You cannot check out yet';
};
```

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/max-condition-operands#readme)

### `local/named-callback`

Pass a function with two or more statements by its name. Write the function above the call.

**Error**

Off in `*.spec.ts`, `*.stub.ts`, `*.stories.ts`, `*.e2e.ts`

**Wrong**

```ts
type Order = { readonly id: string; readonly total: number };

declare const orders: Order[];

orders.forEach((order) => {
  const label = `${order.id}: ${order.total}`;

  console.info(label);
});
```

**Right**

```ts
type Order = { readonly id: string; readonly total: number };

declare const orders: Order[];

const printOrder = (order: Order): void => {
  const label = `${order.id}: ${order.total}`;

  console.info(label);
};

orders.forEach(printOrder);
```

Only the statements directly in the body count, so an `if` with five lines is one statement. `computed`, `effect`, `linkedSignal`, `afterNextRender`, `afterRenderEffect`, `Promise` and `Observable` take a long callback. The rule is off in test code.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/named-callback#readme)

### `local/no-call-in-condition`

Do not call a function inside an `if` condition. Store the result in a `const` with a clear name and check that.

**Error**

**Wrong**

```ts
const errorOf = (email: string): string | null => {
  if (!email.includes('@')) return 'Enter a full email address';

  return null;
};
```

**Right**

```ts
const errorOf = (email: string): string | null => {
  const hasAtSign = email.includes('@');

  if (!hasAtSign) return 'Enter a full email address';

  return null;
};
```

Calls of type guards (`value is User`) and calls without arguments on `this`, such as `this.isOpen()`, are allowed.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-call-in-condition#readme)

### `local/no-commented-out-code`

Delete code instead of commenting it out. Version control keeps the old lines.

**Error**

**Wrong**

```ts
const saveOrder = (id: number): string => {
  // const total = sumOf(id);
  return `Saved ${id}`;
};
```

**Right**

```ts
const saveOrder = (id: number): string => {
  // The total is not part of the message, because the server counts it.
  return `Saved ${id}`;
};
```

Words, lint directives, links, license headers and examples in JSDoc are allowed.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-commented-out-code#readme)

### `local/no-grouped-condition`

Do not mix `&&` and `||` in one condition. Give the part in parentheses a name.

**Error**

**Wrong**

```ts
type User = { readonly isActive: boolean; readonly isAdmin: boolean; readonly isOwner: boolean };

const canEdit = (user: User): boolean => {
  if (user.isActive && (user.isAdmin || user.isOwner)) return true;

  return false;
};
```

**Right**

```ts
type User = { readonly isActive: boolean; readonly isAdmin: boolean; readonly isOwner: boolean };

const canEdit = (user: User): boolean => {
  const hasEditRole = user.isAdmin || user.isOwner;

  if (user.isActive && hasEditRole) return true;

  return false;
};
```

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-grouped-condition#readme)

### `local/no-inline-object-types`

Give every object type a name with `type`. Do not write its properties directly in a parameter, a property or a generic.

**Error**

**Wrong**

```ts
const labelOf = (order: { readonly id: string; readonly total: number }): string => {
  return `${order.id}: ${order.total}`;
};
```

**Right**

```ts
type Order = { readonly id: string; readonly total: number };

const labelOf = (order: Order): string => {
  return `${order.id}: ${order.total}`;
};
```

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-inline-object-types#readme)

### `local/no-inline-return-object`

Store an object in a `const` with a clear name before you return it.

**Error**

**Wrong**

```ts
type Size = { readonly width: number; readonly height: number };

const doubled = (size: Size): Size => {
  return { width: size.width * 2, height: size.height * 2 };
};
```

**Right**

```ts
type Size = { readonly width: number; readonly height: number };

const doubled = (size: Size): Size => {
  const doubledSize: Size = { width: size.width * 2, height: size.height * 2 };

  return doubledSize;
};
```

`eslint --fix` does this when the function declares its return type. It names the constant after the type, or `result` when that name is in use.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-inline-return-object#readme)

### `local/no-inner-function`

Do not write a named function inside another function when it can stand outside. Pass the values it needs as arguments.

**Error**

Off in `*.spec.ts`, `*.stub.ts`, `*.stories.ts`, `*.e2e.ts`

**Wrong**

```ts
const pricesWithTax = (prices: number[], rate: number): number[] => {
  const withTax = (price: number): number => price * (1 + rate);

  return prices.map((price) => withTax(price));
};
```

**Right**

```ts
const withTax = (price: number, rate: number): number => price * (1 + rate);

const pricesWithTax = (prices: number[], rate: number): number[] => {
  return prices.map((price) => withTax(price, rate));
};
```

A function that uses `this` or a variable that changes may stay inside. So may a callback that you pass on by its name, when it uses values from around it. When it uses nothing from around it, move it out. The rule is off in test code.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-inner-function#readme)

### `local/no-nested-object-value`

Keep the values in an object simple. Give a nested object, a list of objects, a `? :` or a chain of calls a name first.

**Error**

**Wrong**

```ts
const order = {
  id: 'A-17',
  customer: { name: 'Ada', city: 'London' }
};
```

**Right**

```ts
const customer = { name: 'Ada', city: 'London' };
const order = { id: 'A-17', customer };
```

Files such as `vite.config.ts` and `order.schema.ts`, and objects passed to a decorator, are not checked.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-nested-object-value#readme)

### `local/no-spread-expression`

Write only a name or a property after `...`. Store the result of a call or a calculation in a `const` first.

**Error**

**Wrong**

```ts
const withItem = (item: string, saved?: string[]): string[] => {
  return [...(saved ?? []), item];
};
```

**Right**

```ts
const withItem = (item: string, saved?: string[]): string[] => {
  const savedItems = saved ?? [];

  return [...savedItems, item];
};
```

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-spread-expression#readme)

### `local/no-unused-exports`

Remove `export` from code that no other file imports. Delete the code if its own file does not use it either.

**Error**

**Wrong**

`price.ts`

```ts
export const CURRENCY = 'EUR';

export const formatPrice = (price: number): string => `${price} ${CURRENCY}`;
```

`main.ts`

```ts
import { formatPrice } from './price';

document.title = formatPrice(20);
```

**Right**

`price.ts`

```ts
const CURRENCY = 'EUR';

export const formatPrice = (price: number): string => `${price} ${CURRENCY}`;
```

`main.ts`

```ts
import { formatPrice } from './price';

document.title = formatPrice(20);
```

Files that are read from outside, such as `main.ts`, `src/index.ts`, `public-api.ts`, specs and stories, are not checked. An `index.ts` in a deeper folder is.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-unused-exports#readme)

### `local/one-line-guard`

Write an `if` that only returns, throws, continues or breaks on one line without braces, when it fits in 135 characters.

**Error**

**Options**

```json
[
  {
    "maxLineLength": 135
  }
]
```

**Wrong**

```ts
const initialOf = (name: string): string => {
  if (name === '') {
    return '?';
  }

  return name.charAt(0);
};
```

**Right**

```ts
const initialOf = (name: string): string => {
  if (name === '') return '?';

  return name.charAt(0);
};
```

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/one-line-guard#readme)

### `local/readonly-type-properties`

Write `readonly` in front of properties with a simple type, such as `string`, `number` or `boolean`. Write arrays as `string[]`, without `readonly`.

**Error**

**Wrong**

```ts
type Order = {
  id: string;
  total: number;
  items: readonly string[];
};
```

**Right**

```ts
type Order = {
  readonly id: string;
  readonly total: number;
  items: string[];
};
```

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/readonly-type-properties#readme)

### `local/ternary-branch-shape`

Use only names, fixed values and properties as the two results of `? :`. Store calls and calculations in a `const` first.

**Error**

**Wrong**

```ts
const priceOf = (price: number, isMember: boolean): number => {
  return isMember ? price * 0.9 : price;
};
```

**Right**

```ts
const priceOf = (price: number, isMember: boolean): number => {
  const memberPrice = price * 0.9;

  return isMember ? memberPrice : price;
};
```

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/ternary-branch-shape#readme)

### `local/test-file-shape`

Keep test data in the folders below `test/`. Name a stub in capitals with `_STUB` at the end and give it a type. Name a mock with `Mock` at the end.

**Error**

**Wrong**

`orders/test/stubs/order.stub.ts`

```ts
export const order = { id: 'A-17', total: 20 };
```

`orders/common/order.type.ts`

```ts
export type Order = {
  readonly id: string;
  readonly total: number;
};
```

**Right**

`orders/test/stubs/order.stub.ts`

```ts
import type { Order } from '../../common/order.type';

export const ORDER_STUB: Order = { id: 'A-17', total: 20 };
```

`orders/common/order.type.ts`

```ts
export type Order = {
  readonly id: string;
  readonly total: number;
};
```

Stubs belong in `test/stubs/`, mocks in `test/mocks/`, fixtures in `test/fixtures/` and helpers for specs in `test/utils/*.spec.util.ts`.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/test-file-shape#readme)

### `local/type-placement`

Put exported types in a `common/*.type.ts` file and import them from there. Keep constants, functions and classes out of `*.type.ts` files. Export only constants from a `*.const.ts` file.

**Error**

**Wrong**

`orders/order-label.ts`

```ts
export type Order = {
  readonly id: string;
  readonly total: number;
};

export const orderLabel = (order: Order): string => `${order.id}: ${order.total}`;
```

**Right**

`orders/order-label.ts`

```ts
import type { Order } from './common/order.type';

export const orderLabel = (order: Order): string => `${order.id}: ${order.total}`;
```

`orders/common/order.type.ts`

```ts
export type Order = {
  readonly id: string;
  readonly total: number;
};
```

A type that only its own file uses may stay there, without `export`.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/type-placement#readme)

### `local/util-purity`

Name each file in a `utils/` folder `*.util.ts`, and make the result of its functions depend only on their parameters. Pass in the time, a random value or the content of a file, and keep no state in the file.

**Error**

**Wrong**

`orders/utils/is-overdue.util.ts`

```ts
export const isOverdue = (dueDate: Date): boolean => dueDate.getTime() < Date.now();
```

**Right**

`orders/utils/is-overdue.util.ts`

```ts
export const isOverdue = (dueDate: Date, now: Date): boolean => dueDate < now;
```

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/util-purity#readme)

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

Wrong hides that `password` is missing. The rule is on in tests and stories too: give a stub or a mock its real type.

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

Write variables, functions and parameters in `camelCase` and types in `PascalCase`. Constants may also be in `UPPER_CASE`, and properties in `PascalCase` or `snake_case`. In types and object literals, properties may also be in `UPPER_CASE` or start with two underscores, such as `__typename`.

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

### `@typescript-eslint/no-base-to-string`

Do not turn an object into text with `String()`, `toString()` or `join()` when it has no text form of its own. Use one of its properties.

**Error**

**Wrong**

```ts
type Customer = { readonly name: string };

const customer: Customer = { name: 'Ann' };

export const greeting = 'Hello ' + String(customer);
```

**Right**

```ts
type Customer = { readonly name: string };

const customer: Customer = { name: 'Ann' };

export const greeting = 'Hello ' + customer.name;
```

Wrong gives the text `Hello [object Object]`.

[Rule documentation](https://typescript-eslint.io/rules/no-base-to-string/)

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

### `@typescript-eslint/no-deprecated`

Do not use anything marked `@deprecated`. The message repeats the reason its author gave.

**Error**

**Wrong**

```ts
/** @deprecated Use `priceOf` instead. */
const getPrice = (net: number): number => net * 1.2;

export const total = getPrice(100);
```

**Right**

```ts
const priceOf = (net: number): number => net * 1.2;

export const total = priceOf(100);
```

[Rule documentation](https://typescript-eslint.io/rules/no-deprecated/)

### `@typescript-eslint/no-duplicate-type-constituents`

List each type in a union or intersection once. A repeated type has no effect, and often another type was meant.

**Error**

**Wrong**

```ts
export type OrderStatus = 'open' | 'paid' | 'open';
```

**Right**

```ts
export type OrderStatus = 'open' | 'paid' | 'sent';
```

[Rule documentation](https://typescript-eslint.io/rules/no-duplicate-type-constituents/)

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

### `@typescript-eslint/no-for-in-array`

Do not loop over an array with `for-in`. Use `for-of`, with `entries()` when you need the index.

**Error**

**Wrong**

```ts
const products = ['apple', 'bread'];

for (const index in products) {
  console.warn(index + 1, products[index]);
}
```

**Right**

```ts
const products = ['apple', 'bread'];

for (const [index, product] of products.entries()) {
  console.warn(index + 1, product);
}
```

In a `for-in` loop the index is text, so Wrong writes `01` and `11` where Right writes `1` and `2`.

[Rule documentation](https://typescript-eslint.io/rules/no-for-in-array/)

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

### `@typescript-eslint/no-implied-eval`

Pass a function to `setTimeout` and `setInterval`, not text with code in it. TypeScript does not check that text, and a content security policy can block it.

**Error**

**Wrong**

```ts
setTimeout('location.reload()', 1000);
```

**Right**

```ts
setTimeout(() => {
  location.reload();
}, 1000);
```

[Rule documentation](https://typescript-eslint.io/rules/no-implied-eval/)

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

**Error**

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

### `@typescript-eslint/no-misused-spread`

Do not spread a class instance, because the copy loses its methods. Create a new instance, or use a `type` for plain data.

**Error**

**Wrong**

```ts
class Cart {
  public total = 0;

  public add(price: number): void {
    this.total += price;
  }
}

const cart = new Cart();

export const copy = { ...cart };
```

**Right**

```ts
type Cart = { readonly total: number };

const cart: Cart = { total: 0 };

export const copy = { ...cart };
```

Spreading a text, as in `[...name]`, is reported too, because it breaks some emojis apart.

[Rule documentation](https://typescript-eslint.io/rules/no-misused-spread/)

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

### `@typescript-eslint/no-redundant-type-constituents`

Leave out a type that another type in the same union already includes. With `string` in the union, TypeScript no longer checks or suggests the other texts.

**Error**

**Wrong**

```ts
export type Size = 'small' | 'large' | string;
```

**Right**

```ts
export type Size = 'small' | 'large';
```

A type from an import that TypeScript cannot find counts as `any`, which includes every other type. Fix that import first.

[Rule documentation](https://typescript-eslint.io/rules/no-redundant-type-constituents/)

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

### `@typescript-eslint/no-unnecessary-type-assertion`

Remove `as` and `!` where the value already has that type. They can hide a real error when the type changes later.

**Error**

**Wrong**

```ts
const title = document.title;

export const heading = title!.toUpperCase();
```

**Right**

```ts
const title = document.title;

export const heading = title.toUpperCase();
```

[Rule documentation](https://typescript-eslint.io/rules/no-unnecessary-type-assertion/)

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

### `@typescript-eslint/no-unsafe-enum-comparison`

Compare an enum value with a member of that enum, not with its number or text.

**Error**

**Wrong**

```ts
import { ChangeDetectionStrategy } from '@angular/core';

export const isOnPush = (strategy: ChangeDetectionStrategy): boolean => {
  return strategy === 0;
};
```

**Right**

```ts
import { ChangeDetectionStrategy } from '@angular/core';

export const isOnPush = (strategy: ChangeDetectionStrategy): boolean => {
  return strategy === ChangeDetectionStrategy.OnPush;
};
```

This is for enums from packages. The preset does not allow enums in your own code.

[Rule documentation](https://typescript-eslint.io/rules/no-unsafe-enum-comparison/)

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

### `@typescript-eslint/no-unsafe-unary-minus`

Put `-` only in front of a number. TypeScript also allows it in front of text and objects, where the result can be `NaN`.

**Error**

**Wrong**

```ts
export const refundOf = (price: string): number => -price;
```

**Right**

```ts
export const refundOf = (price: number): number => -price;
```

[Rule documentation](https://typescript-eslint.io/rules/no-unsafe-unary-minus/)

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

### `@typescript-eslint/prefer-promise-reject-errors`

Reject a promise with an `Error` object, not with text or another value. Only an `Error` has a stack trace that shows where it came from.

**Error**

**Wrong**

```ts
export const loadOrders = async (): Promise<Response> => {
  return Promise.reject('You are offline');
};
```

**Right**

```ts
export const loadOrders = async (): Promise<Response> => {
  return Promise.reject(new Error('You are offline'));
};
```

[Rule documentation](https://typescript-eslint.io/rules/prefer-promise-reject-errors/)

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
  const match = /\d{4}/.exec(date);

  return match?.[0];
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

### `@typescript-eslint/related-getter-setter-pairs`

Let a setter accept every value that its getter returns, so that `cart.count = cart.count` is valid.

**Error**

**Wrong**

```ts
export class Cart {
  private items = 0;

  public get count(): number | string {
    return this.items;
  }

  public set count(value: number) {
    this.items = value;
  }
}
```

**Right**

```ts
export class Cart {
  private items = 0;

  public get count(): number {
    return this.items;
  }

  public set count(value: number | string) {
    this.items = Number(value);
  }
}
```

[Rule documentation](https://typescript-eslint.io/rules/related-getter-setter-pairs/)

### `@typescript-eslint/require-array-sort-compare`

Pass a compare function to `sort()` and `toSorted()`. Without one, numbers are sorted as text.

**Error**

**Wrong**

```ts
export const prices = [10, 9, 1].toSorted();
```

**Right**

```ts
export const prices = [10, 9, 1].toSorted((a, b) => a - b);
```

Wrong gives `[1, 10, 9]`. Arrays of strings need no compare function.

[Rule documentation](https://typescript-eslint.io/rules/require-array-sort-compare/)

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

### `@typescript-eslint/unbound-method`

Do not pass a method without its object, because `this` is then missing when the method runs. Call it inside an arrow function.

**Error**

Off in `*.spec.ts`, `*.state.ts`, `*.e2e.ts`

**Options**

```json
[
  {
    "ignoreStatic": true
  }
]
```

**Wrong**

```ts
class Cart {
  private total = 0;

  public add(price: number): void {
    this.total += price;
  }
}

const cart = new Cart();

[5, 10].forEach(cart.add);
```

**Right**

```ts
class Cart {
  private total = 0;

  public add(price: number): void {
    this.total += price;
  }
}

const cart = new Cart();

[5, 10].forEach((price) => {
  cart.add(price);
});
```

Static methods, such as `Validators.required` in Angular, are allowed. `.spec.ts`, `.test.ts` and `.e2e.ts` files may pass any method, and so may `.state.ts` files, because NGXS handlers destructure their context: `add({ patchState }: StateContext<Todos>)`.

[Rule documentation](https://typescript-eslint.io/rules/unbound-method/)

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

### `@typescript-eslint/use-unknown-in-catch-callback-variable`

Give the error in a promise `.catch()` the type `unknown`, and check it before you use it.

**Error**

**Wrong**

```ts
export const logFailure = async (request: Promise<void>): Promise<void> =>
  request.catch((error) => {
    console.error(error);
  });
```

**Right**

```ts
export const logFailure = async (request: Promise<void>): Promise<void> =>
  request.catch((error: unknown) => {
    console.error(error);
  });
```

RxJS `catchError` and the `error` callback of `subscribe` are not checked.

[Rule documentation](https://typescript-eslint.io/rules/use-unknown-in-catch-callback-variable/)

### `import-x/consistent-type-specifier-style`

Import types in a separate `import type` statement. Do not write `type` in front of single names.

**Error**

**Options**

```json
[
  "prefer-top-level"
]
```

**Wrong**

```ts
import { type Observable, map } from 'rxjs';
```

**Right**

```ts
import type { Observable } from 'rxjs';
import { map } from 'rxjs';
```

[Rule documentation](https://github.com/un-ts/eslint-plugin-import-x/blob/v4.20.3/docs/rules/consistent-type-specifier-style.md)

### `import-x/first`

Put all imports at the top of the file. They run before the other code anyway, wherever they stand.

**Error**

**Wrong**

```ts
import { map } from 'rxjs';

const PAGE_SIZE = 20;

import { formatPrice } from './format-price';
```

**Right**

```ts
import { map } from 'rxjs';

import { formatPrice } from './format-price';

const PAGE_SIZE = 20;
```

[Rule documentation](https://github.com/un-ts/eslint-plugin-import-x/blob/v4.20.3/docs/rules/first.md)

### `import-x/newline-after-import`

Leave a blank line between the last import and the code.

**Error**

**Wrong**

```ts
import { of } from 'rxjs';
const sizes$ = of('S', 'M', 'L');
```

**Right**

```ts
import { of } from 'rxjs';

const sizes$ = of('S', 'M', 'L');
```

[Rule documentation](https://github.com/un-ts/eslint-plugin-import-x/blob/v4.20.3/docs/rules/newline-after-import.md)

### `import-x/no-anonymous-default-export`

Give a default export a name, so that searches and error messages can show it.

**Error**

**Wrong**

```ts
export default (price: number): string => price.toFixed(2);
```

**Right**

```ts
const formatPrice = (price: number): string => price.toFixed(2);

export default formatPrice;
```

[Rule documentation](https://github.com/un-ts/eslint-plugin-import-x/blob/v4.20.3/docs/rules/no-anonymous-default-export.md)

### `import-x/no-cycle`

Do not let two files import each other, directly or through one more file. Move the code that both need into a file of its own.

**Error**

**Options**

```json
[
  {
    "maxDepth": 2,
    "ignoreExternal": true,
    "allowUnsafeDynamicCyclicDependency": false,
    "includeTypes": false
  }
]
```

**Wrong**

`order.ts`

```ts
import { formatPrice } from './format-price';

export const CURRENCY = 'EUR';

export const orderLabel = (total: number): string => `Total: ${formatPrice(total)}`;
```

`format-price.ts`

```ts
import { CURRENCY } from './order';

export const formatPrice = (price: number): string => `${price} ${CURRENCY}`;
```

**Right**

`order.ts`

```ts
import { formatPrice } from './format-price';

export const orderLabel = (total: number): string => `Total: ${formatPrice(total)}`;
```

`format-price.ts`

```ts
import { CURRENCY } from './currency';

export const formatPrice = (price: number): string => `${price} ${CURRENCY}`;
```

`currency.ts`

```ts
export const CURRENCY = 'EUR';
```

Imports of types only, with `import type`, do not count.

[Rule documentation](https://github.com/un-ts/eslint-plugin-import-x/blob/v4.20.3/docs/rules/no-cycle.md)

### `import-x/no-duplicates`

**Error**

[Full entry on the Base page](base.md#import-xno-duplicates)

### `import-x/no-mutable-exports`

Do not export a `let` or `var`: its value can change while other files use it. Export a `const`, or a function that returns the current value.

**Error**

**Wrong**

```ts
export let taxRate = 0.2;

export const setTaxRate = (rate: number): void => {
  taxRate = rate;
};
```

**Right**

```ts
let taxRate = 0.2;

export const getTaxRate = (): number => taxRate;

export const setTaxRate = (rate: number): void => {
  taxRate = rate;
};
```

[Rule documentation](https://github.com/un-ts/eslint-plugin-import-x/blob/v4.20.3/docs/rules/no-mutable-exports.md)

### `import-x/no-self-import`

**Error**

[Full entry on the Base page](base.md#import-xno-self-import)

### `import-x/no-self-package-import`

Inside a package, import its files by relative path, not by the name of the package.

**Error**

**Wrong**

`dialog.ts`

```ts
import { buttonLabel } from '@shop/ui';

export const dialogLabel = `${buttonLabel} and close`;
```

`index.ts`

```ts
export { buttonLabel } from './button';
```

`button.ts`

```ts
export const buttonLabel = 'Save';
```

`package.json`

```json
{
  "name": "@shop/ui",
  "type": "module",
  "exports": "./index.ts"
}
```

**Right**

`dialog.ts`

```ts
import { buttonLabel } from './button';

export const dialogLabel = `${buttonLabel} and close`;
```

`index.ts`

```ts
export { buttonLabel } from './button';
```

`button.ts`

```ts
export const buttonLabel = 'Save';
```

`package.json`

```json
{
  "name": "@shop/ui",
  "type": "module",
  "exports": "./index.ts"
}
```

The rule needs an `exports` field in the `package.json`. It does not check a name that only exists in the `paths` of a `tsconfig.json`.

[Rule documentation](https://github.com/un-ts/eslint-plugin-import-x/blob/v4.20.3/docs/rules/no-self-package-import.md)

### `import-x/no-useless-path-segments`

Write the shortest relative path to a file. Do not leave a folder and enter it again.

**Error**

**Wrong**

`orders/receipt.ts`

```ts
import { formatPrice } from '../orders/format-price';

export const receipt = `Total: ${formatPrice(12.5)}`;
```

`orders/format-price.ts`

```ts
export const formatPrice = (price: number): string => price.toFixed(2);
```

**Right**

`orders/receipt.ts`

```ts
import { formatPrice } from './format-price';

export const receipt = `Total: ${formatPrice(12.5)}`;
```

`orders/format-price.ts`

```ts
export const formatPrice = (price: number): string => price.toFixed(2);
```

[Rule documentation](https://github.com/un-ts/eslint-plugin-import-x/blob/v4.20.3/docs/rules/no-useless-path-segments.md)

### `import-x/order`

Sort imports into groups with a blank line between them: Angular, NestJS, Node.js, other packages, your own aliases such as `@shared/…`, then relative files. Inside a group, sort them by path.

**Error**

**Options**

See [`packages/lint-suite/src/lib/typescript-imports.ts`](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/lint-suite/src/lib/typescript-imports.ts)

**Wrong**

```ts
import { formatPrice } from './format-price';
import { map } from 'rxjs';
import { Injectable } from '@angular/core';
```

**Right**

```ts
import { Injectable } from '@angular/core';

import { map } from 'rxjs';

import { formatPrice } from './format-price';
```

[Rule documentation](https://github.com/un-ts/eslint-plugin-import-x/blob/v4.20.3/docs/rules/order.md)

### `no-restricted-syntax`

Do not use `enum` or `namespace`. Node.js runs TypeScript by removing the types, and these two need to be compiled. Use a union of fixed values, or an object with `as const`.

**Error**

Other options in `*.action.ts`, `*.actions.ts`

```json
[
  {
    "selector": "TSEnumDeclaration[declare!=true]",
    "message": "enum is not erasable syntax; use a union of literals or an as-const object."
  },
  {
    "selector": "UnaryExpression[operator=\"void\"] > CallExpression[callee.name=/^(first|last)ValueFrom$/]:not(:has(CallExpression[callee.name=\"catchError\"]))",
    "message": "void hides a rejection of firstValueFrom() or lastValueFrom(); await it, or handle the error in the pipe or in .catch()."
  },
  {
    "selector": ":matches(TSTypeReference[typeName.name=\"ReturnType\"], TSTypeQuery:not(TSTypeReference[typeName.name=\"ReturnType\"] TSTypeQuery)):not(TSTypeReference[typeName.name=\"Meta\"] *):matches(:not(TSTypeAliasDeclaration *), TSTypeAliasDeclaration TSTypeLiteral *)",
    "message": "An inline typeof or ReturnType hides the type; use its exported type, or name it once: type Timer = ReturnType<typeof setTimeout>."
  }
]
```

**Options**

```json
[
  {
    "selector": "TSEnumDeclaration[declare!=true]",
    "message": "enum is not erasable syntax; use a union of literals or an as-const object."
  },
  {
    "selector": "TSModuleDeclaration[kind=\"namespace\"][declare!=true]",
    "message": "namespace is not erasable syntax; use a module."
  },
  {
    "selector": "UnaryExpression[operator=\"void\"] > CallExpression[callee.name=/^(first|last)ValueFrom$/]:not(:has(CallExpression[callee.name=\"catchError\"]))",
    "message": "void hides a rejection of firstValueFrom() or lastValueFrom(); await it, or handle the error in the pipe or in .catch()."
  },
  {
    "selector": ":matches(TSTypeReference[typeName.name=\"ReturnType\"], TSTypeQuery:not(TSTypeReference[typeName.name=\"ReturnType\"] TSTypeQuery)):not(TSTypeReference[typeName.name=\"Meta\"] *):matches(:not(TSTypeAliasDeclaration *), TSTypeAliasDeclaration TSTypeLiteral *)",
    "message": "An inline typeof or ReturnType hides the type; use its exported type, or name it once: type Timer = ReturnType<typeof setTimeout>."
  }
]
```

**Wrong**

```ts
enum OrderStatus {
  Open = 'open',
  Paid = 'paid'
}

const isPaid = (status: OrderStatus): boolean => status === OrderStatus.Paid;
```

**Right**

```ts
type OrderStatus = 'open' | 'paid';

const isPaid = (status: OrderStatus): boolean => status === 'paid';
```

The rule also reports `namespace`: export from a file of its own instead. `declare enum` and `declare namespace` are allowed. It also reports `typeof` and `ReturnType` in a type, such as `private timer: ReturnType<typeof setTimeout>`, because they hide the type: use the exported type, or give it a name once, as in `type Timer = ReturnType<typeof setTimeout>`. Inside a type alias they are allowed, but not in a member of an object type there. `Meta<typeof Button>` of Storybook is allowed too. It also reports `void firstValueFrom(...)` and `void lastValueFrom(...)`, because `void` hides the error: await the promise, or handle the error with `catchError` in the pipe or with `.catch()`. The `angular`, `vitest` and `fastify` presets add their own entries to this rule. Two of `angular` are about places: a function beside an Angular route table, and a literal or an environment value as the development mode of NGXS.

[Rule documentation](https://eslint.org/docs/latest/rules/no-restricted-syntax)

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

### `@typescript-eslint/ban-ts-comment`

Do not hide type errors with `@ts-ignore` or `@ts-nocheck`. If you cannot fix the error, use `@ts-expect-error` and say why: it reports itself once the error is gone.

**Error**

**Wrong**

```ts
// @ts-ignore
import { drawChart } from 'old-charts';
```

**Right**

```ts
// @ts-expect-error: old-charts has no types
import { drawChart } from 'old-charts';
```

[Rule documentation](https://typescript-eslint.io/rules/ban-ts-comment/)

### `@typescript-eslint/no-array-constructor`

Write a list as `[a, b]`, not as `new Array(a, b)`.

**Error**

**Wrong**

```ts
const sizes = new Array('S', 'M', 'L');
```

**Right**

```ts
const sizes = ['S', 'M', 'L'];
```

`new Array(5)` with a single length, and `new Array<string>()` with a type, are allowed.

[Rule documentation](https://typescript-eslint.io/rules/no-array-constructor/)

### `@typescript-eslint/no-duplicate-enum-values`

Give every member of an `enum` its own value. Two members with the same value cannot be told apart.

**Error**

**Wrong**

```ts
enum OrderStatus {
  open = 'open',
  paid = 'paid',
  shipped = 'paid'
}
```

**Right**

```ts
enum OrderStatus {
  open = 'open',
  paid = 'paid',
  shipped = 'shipped'
}
```

This preset also reports the `enum` itself, with `no-restricted-syntax`.

[Rule documentation](https://typescript-eslint.io/rules/no-duplicate-enum-values/)

### `@typescript-eslint/no-empty-object-type`

Do not use `{}` as a type: it accepts every value except `null` and `undefined`, also a number. Write `object` for any object, or `unknown` for any value.

**Error**

**Wrong**

```ts
const saveSettings = (settings: {}): void => {
  localStorage.setItem('settings', JSON.stringify(settings));
};
```

**Right**

```ts
const saveSettings = (settings: object): void => {
  localStorage.setItem('settings', JSON.stringify(settings));
};
```

[Rule documentation](https://typescript-eslint.io/rules/no-empty-object-type/)

### `@typescript-eslint/no-explicit-any`

Do not use `any`: it turns off type checking for everything the value touches. Use the real type, or `unknown` and check the value before you use it.

**Error**

**Wrong**

```ts
const isEmail = (value: any): boolean => value.includes('@');
```

**Right**

```ts
const isEmail = (value: unknown): boolean => {
  return typeof value === 'string' && value.includes('@');
};
```

[Rule documentation](https://typescript-eslint.io/rules/no-explicit-any/)

### `@typescript-eslint/no-extra-non-null-assertion`

Do not write `!` twice, or in front of `?.`. The extra `!` does nothing.

**Error**

**Wrong**

```ts
type Customer = { readonly name: string };

declare const customer: Customer | undefined;

const name = customer!?.name;
```

**Right**

```ts
type Customer = { readonly name: string };

declare const customer: Customer | undefined;

const name = customer?.name;
```

[Rule documentation](https://typescript-eslint.io/rules/no-extra-non-null-assertion/)

### `@typescript-eslint/no-misused-new`

Write a `class` when you want to create objects with `new`. A `constructor` in a type or interface is only a method with that name.

**Error**

**Wrong**

```ts
type Cart = {
  readonly itemCount: number;
  constructor(itemCount: number): void;
};
```

**Right**

```ts
class Cart {
  public readonly itemCount: number;

  public constructor(itemCount: number) {
    this.itemCount = itemCount;
  }
}
```

[Rule documentation](https://typescript-eslint.io/rules/no-misused-new/)

### `@typescript-eslint/no-namespace`

Do not group code in a `namespace`. A file is already a module: export from it directly.

**Error**

Off in `*.action.ts`, `*.actions.ts`

**Wrong**

```ts
export namespace Price {
  export const withTax = (price: number): number => price * 1.2;
}
```

**Right**

```ts
export const priceWithTax = (price: number): number => price * 1.2;
```

[Rule documentation](https://typescript-eslint.io/rules/no-namespace/)

### `@typescript-eslint/no-non-null-asserted-optional-chain`

Do not write `!` after a `?.` chain. The chain can give `undefined`, so handle that case.

**Error**

**Wrong**

```ts
type Customer = { readonly name: string };

declare const customer: Customer | undefined;

const name: string = customer?.name!;
```

**Right**

```ts
type Customer = { readonly name: string };

declare const customer: Customer | undefined;

const name: string = customer?.name ?? 'Guest';
```

[Rule documentation](https://typescript-eslint.io/rules/no-non-null-asserted-optional-chain/)

### `@typescript-eslint/no-require-imports`

Load modules with `import`, not with `require()`.

**Error**

**Wrong**

```ts
const { join } = require('node:path');

const configPath = join('config', 'shop.json');
```

**Right**

```ts
import { join } from 'node:path';

const configPath = join('config', 'shop.json');
```

[Rule documentation](https://typescript-eslint.io/rules/no-require-imports/)

### `@typescript-eslint/no-this-alias`

Do not store `this` in a variable. Use an arrow function, which keeps the `this` of the code around it.

**Error**

**Wrong**

```ts
class Clock {
  private seconds = 0;

  public start(): void {
    const self = this;

    setInterval(function () {
      self.seconds += 1;
    }, 1000);
  }
}
```

**Right**

```ts
class Clock {
  private seconds = 0;

  public start(): void {
    setInterval(() => {
      this.seconds += 1;
    }, 1000);
  }
}
```

[Rule documentation](https://typescript-eslint.io/rules/no-this-alias/)

### `@typescript-eslint/no-unnecessary-type-constraint`

Remove `extends unknown` and `extends any` from type parameters. Every type fits them, so they change nothing.

**Error**

**Wrong**

```ts
const firstOf = <Item extends unknown>(items: Item[]): Item | undefined => items[0];
```

**Right**

```ts
const firstOf = <Item>(items: Item[]): Item | undefined => items[0];
```

[Rule documentation](https://typescript-eslint.io/rules/no-unnecessary-type-constraint/)

### `@typescript-eslint/no-unsafe-declaration-merging`

Do not give a class and an interface the same name. TypeScript merges them and does not check that the class sets the members of the interface.

**Error**

**Wrong**

```ts
interface Cart {
  readonly currency: string;
}

class Cart {
  public readonly items: string[] = [];
}
```

**Right**

```ts
class Cart {
  public readonly currency: string = 'EUR';
  public readonly items: string[] = [];
}
```

In Wrong, `new Cart().currency` is `undefined`, but its type says `string`.

[Rule documentation](https://typescript-eslint.io/rules/no-unsafe-declaration-merging/)

### `@typescript-eslint/no-unsafe-function-type`

Do not use the type `Function`: it accepts any arguments and returns `any`. Write the parameters and the return type.

**Error**

**Wrong**

```ts
const onSave = (callback: Function): void => {
  callback('saved');
};
```

**Right**

```ts
const onSave = (callback: (message: string) => void): void => {
  callback('saved');
};
```

[Rule documentation](https://typescript-eslint.io/rules/no-unsafe-function-type/)

### `@typescript-eslint/no-unused-expressions`

Remove a statement that does nothing, or finish it. Often the `()` of a call or an assignment is missing.

**Error**

**Options**

```json
[
  {
    "allowShortCircuit": true,
    "allowTaggedTemplates": false,
    "allowTernary": true
  }
]
```

**Wrong**

```ts
const closeDialog = (dialog: HTMLDialogElement): void => {
  dialog.close;
};
```

**Right**

```ts
const closeDialog = (dialog: HTMLDialogElement): void => {
  dialog.close();
};
```

[Rule documentation](https://typescript-eslint.io/rules/no-unused-expressions/)

### `@typescript-eslint/no-unused-vars`

Remove variables, imports, types and parameters that nothing uses.

**Error**

**Wrong**

```ts
export const totalOf = (prices: number[]): number => {
  const count = prices.length;

  return prices.reduce((sum, price) => sum + price, 0);
};
```

**Right**

```ts
export const totalOf = (prices: number[]): number => {
  return prices.reduce((sum, price) => sum + price, 0);
};
```

[Rule documentation](https://typescript-eslint.io/rules/no-unused-vars/)

### `@typescript-eslint/no-wrapper-object-types`

Write basic types in lowercase: `string`, `number`, `boolean`. `String`, `Number` and `Boolean` are the types of wrapper objects.

**Error**

**Wrong**

```ts
const greet = (name: String): string => `Hello ${name}`;
```

**Right**

```ts
const greet = (name: string): string => `Hello ${name}`;
```

[Rule documentation](https://typescript-eslint.io/rules/no-wrapper-object-types/)

### `@typescript-eslint/prefer-as-const`

Write `as const` to keep the exact value as the type, instead of writing the value a second time.

**Error**

**Wrong**

```ts
const sorting = { field: 'price', direction: 'asc' as 'asc' };
```

**Right**

```ts
const sorting = { field: 'price', direction: 'asc' as const };
```

[Rule documentation](https://typescript-eslint.io/rules/prefer-as-const/)

### `@typescript-eslint/prefer-namespace-keyword`

Declare a global object of a script with `namespace`, not with the old keyword `module`.

**Error**

**Wrong**

`analytics.d.ts`

```ts
declare module Analytics {
  function track(event: string): void;
}
```

**Right**

`analytics.d.ts`

```ts
declare namespace Analytics {
  function track(event: string): void;
}
```

`declare module 'old-charts'`, with the name of a package in quotes, is allowed.

[Rule documentation](https://typescript-eslint.io/rules/prefer-namespace-keyword/)

### `@typescript-eslint/triple-slash-reference`

Load other files and types with `import`, not with a `/// <reference>` comment.

**Error**

**Wrong**

```ts
/// <reference path="./analytics.ts" />

track('checkout');
```

**Right**

```ts
import { track } from './analytics';

track('checkout');
```

[Rule documentation](https://typescript-eslint.io/rules/triple-slash-reference/)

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
