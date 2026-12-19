# Base

<!-- Generated file. Edit the examples in shared/rule-docs/src/examples, then run: pnpm exec nx run rule-docs:generate -->

This preset checks JavaScript and TypeScript files: `.js`, `.jsx`, `.cjs`, `.mjs`, `.ts`, `.tsx`, `.cts` and `.mts`.

- [Rules added by lint-suite](#rules-added-by-lint-suite)
- [From eslint-plugin-import-x `recommended`](#from-eslint-plugin-import-x-recommended)
- [From @stylistic `recommended`](#from-stylistic-recommended)

## Rules added by lint-suite

### `@eslint-community/eslint-comments/no-unlimited-disable`

Name the rules that an `eslint-disable` comment turns off. Without names, it hides every problem, also new ones.

**Error**

**Wrong**

```ts
// eslint-disable-next-line
console.log('Server started');
```

**Right**

```ts
// eslint-disable-next-line no-console -- the command line tool prints its result
console.log('Server started');
```

[Rule documentation](https://eslint-community.github.io/eslint-plugin-eslint-comments/rules/no-unlimited-disable.html)

### `@eslint-community/eslint-comments/require-description`

Write the reason for an `eslint-disable` comment after `--`. A comment such as `/* eslint no-console: off */` needs one too.

**Error**

**Options**

```json
[
  {
    "ignore": [
      "eslint-enable",
      "exported",
      "global",
      "globals"
    ]
  }
]
```

**Wrong**

```ts
// eslint-disable-next-line no-console
console.log('Server started');
```

**Right**

```ts
// eslint-disable-next-line no-console -- the command line tool prints its result
console.log('Server started');
```

The comments `eslint-enable`, `global`, `globals` and `exported` need no reason.

[Rule documentation](https://eslint-community.github.io/eslint-plugin-eslint-comments/rules/require-description.html)

### `@stylistic/max-len`

Keep a line at 135 characters or fewer. Split a longer one over several lines.

**Error**

**Options**

```json
[
  {
    "code": 135,
    "tabWidth": 4,
    "ignoreComments": true
  }
]
```

**Wrong**

```ts
export const isShippingFree = (total: number, country: string): boolean => total > 100 && (country === 'Germany' || country === 'Austria' || country === 'Switzerland' || country === 'Luxembourg');
```

**Right**

```ts
const FREE_COUNTRIES = ['Germany', 'Austria', 'Switzerland', 'Luxembourg'];

export const isShippingFree = (total: number, country: string): boolean => {
  return total > 100 && FREE_COUNTRIES.includes(country);
};
```

Lines with comments may be longer.

[Rule documentation](https://eslint.style/rules/max-len)

### `@stylistic/padding-line-between-statements`

Put a blank line after a group of variable declarations, between exports, and before `if`, `for`, `return`, `throw`, `switch`, `try`, `class` and `function`.

**Error**

**Options**

See [`packages/lint-suite/src/lib/base-practices.ts`](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/lint-suite/src/lib/base-practices.ts)

**Wrong**

```ts
export const TAX = 1.2;
export const priceOf = (net: number, isTaxFree: boolean): number => {
  const gross = net * TAX;
  if (isTaxFree) return net;
  return gross;
};
```

**Right**

```ts
export const TAX = 1.2;

export const priceOf = (net: number, isTaxFree: boolean): number => {
  const gross = net * TAX;

  if (isTaxFree) return net;

  return gross;
};
```

[Rule documentation](https://eslint.style/rules/padding-line-between-statements)

### `array-callback-return`

Return a value on every path of a callback for `map()`, `filter()` and similar methods. A path without `return` gives `undefined`.

**Error**

**Wrong**

```ts
export const priceLabels = (prices: number[]): (string | undefined)[] =>
  prices.map((price) => {
    if (price > 100) return 'high';
  });
```

**Right**

```ts
export const priceLabels = (prices: number[]): string[] =>
  prices.map((price) => {
    if (price > 100) return 'high';

    return 'normal';
  });
```

[Rule documentation](https://eslint.org/docs/latest/rules/array-callback-return)

### `class-methods-use-this`

Move a method that does not use `this` out of the class and make it a function.

**Error**

Off in `*.state.ts`

**Wrong**

```ts
export class Cart {
  private total = 0;

  add(price: number): void {
    this.total += this.withTax(price);
  }

  withTax(price: number): number {
    return price * 1.2;
  }
}
```

**Right**

```ts
const withTax = (price: number): number => price * 1.2;

export class Cart {
  private total = 0;

  add(price: number): void {
    this.total += withTax(price);
  }
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/class-methods-use-this)

### `complexity`

Keep the number of paths through a function at 10 or fewer. A function starts with one, and each `if`, `case`, loop, `&&`, `||` and ternary adds one. Use a lookup or split the function.

**Warning**

Other options in `*.spec.ts`

```json
[
  {
    "max": 3
  }
]
```

**Options**

```json
[
  10
]
```

**Wrong**

```ts
export const shipsTo = (country: string): boolean => {
  return (
    country === 'AT' ||
    country === 'BE' ||
    country === 'DE' ||
    country === 'DK' ||
    country === 'ES' ||
    country === 'FI' ||
    country === 'FR' ||
    country === 'IT' ||
    country === 'NL' ||
    country === 'PT' ||
    country === 'SE'
  );
};
```

**Right**

```ts
const COUNTRIES = 'AT BE DE DK ES FI FR IT NL PT SE'.split(' ');

export const shipsTo = (country: string): boolean => {
  return COUNTRIES.includes(country);
};
```

[Rule documentation](https://eslint.org/docs/latest/rules/complexity)

### `curly`

Put braces around the body of an `if`, `else` or loop when the body is not on the same line.

**Error**

**Options**

```json
[
  "multi-line"
]
```

**Wrong**

```ts
export const discountOf = (total: number): number => {
  if (total > 100)
    return 10;

  return 0;
};
```

**Right**

```ts
export const discountOf = (total: number): number => {
  if (total > 100) {
    return 10;
  }

  return 0;
};
```

A body on the same line needs no braces: `if (total > 100) return 10;`.

[Rule documentation](https://eslint.org/docs/latest/rules/curly)

### `eqeqeq`

Compare with `===` and `!==`. `==` and `!=` convert the values first, so `0 == ""` is true.

**Error**

**Options**

```json
[
  "always",
  {
    "null": "ignore"
  }
]
```

**Wrong**

```ts
export const isEmpty = (count: number): boolean => count == 0;
```

**Right**

```ts
export const isEmpty = (count: number): boolean => count === 0;
```

`value == null` is allowed, because it checks for `null` and `undefined` together.

[Rule documentation](https://eslint.org/docs/latest/rules/eqeqeq)

### `grouped-accessor-pairs`

Write the getter and the setter of a property next to each other, the getter first.

**Error**

**Options**

```json
[
  "getBeforeSet",
  {
    "enforceForTSTypes": false
  }
]
```

**Wrong**

```ts
export class Cart {
  private items = 0;

  set count(value: number) {
    this.items = value;
  }

  get count(): number {
    return this.items;
  }
}
```

**Right**

```ts
export class Cart {
  private items = 0;

  get count(): number {
    return this.items;
  }

  set count(value: number) {
    this.items = value;
  }
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/grouped-accessor-pairs)

### `max-depth`

Do not nest blocks such as `if` and `for` more than 4 deep. Move the inner part into its own function.

**Warning**

**Wrong**

```ts
export const unpaidIds = (regions: Region[]): string[] => {
  const ids: string[] = [];

  for (const region of regions) {
    for (const shop of region.shops) {
      if (shop.isOpen) {
        for (const order of shop.orders) {
          if (!order.isPaid) {
            ids.push(order.id);
          }
        }
      }
    }
  }

  return ids;
};
```

**Right**

```ts
const unpaidIdsOf = (shop: Shop): string[] => {
  if (!shop.isOpen) return [];

  const unpaid = shop.orders.filter((order) => !order.isPaid);

  return unpaid.map((order) => order.id);
};

export const unpaidIds = (regions: Region[]): string[] => {
  const shops = regions.flatMap((region) => region.shops);

  return shops.flatMap(unpaidIdsOf);
};
```

[Rule documentation](https://eslint.org/docs/latest/rules/max-depth)

### `max-lines`

Keep a file at 150 lines or fewer. Split a longer one by topic into several files.

**Error**

Other options in `*.spec.ts`

```json
[
  {
    "max": 300,
    "skipBlankLines": true,
    "skipComments": true
  }
]
```

**Options**

```json
[
  {
    "max": 150,
    "skipBlankLines": true,
    "skipComments": true
  }
]
```

**Wrong**

`texts.ts`

```ts
export const CART_TEXTS = {
  cart1: 'Cart text 1',
  cart2: 'Cart text 2',
  cart3: 'Cart text 3',
  cart4: 'Cart text 4',
  cart5: 'Cart text 5',
  cart6: 'Cart text 6',
  cart7: 'Cart text 7',
  cart8: 'Cart text 8',
  cart9: 'Cart text 9',
```

… and 155 more lines.

**Right**

`cart-texts.ts`

```ts
export const CART_TEXTS = {
  cart1: 'Cart text 1',
  cart2: 'Cart text 2',
  cart3: 'Cart text 3',
  cart4: 'Cart text 4',
  cart5: 'Cart text 5',
  cart6: 'Cart text 6',
  cart7: 'Cart text 7',
  cart8: 'Cart text 8',
  cart9: 'Cart text 9',
```

… and 72 more lines.

`order-texts.ts`

```ts
export const ORDER_TEXTS = {
  order1: 'Order text 1',
  order2: 'Order text 2',
  order3: 'Order text 3',
  order4: 'Order text 4',
  order5: 'Order text 5',
  order6: 'Order text 6',
  order7: 'Order text 7',
  order8: 'Order text 8',
  order9: 'Order text 9',
```

… and 72 more lines.

Blank lines and comments do not count.

[Rule documentation](https://eslint.org/docs/latest/rules/max-lines)

### `max-lines-per-function`

Keep a function at 50 lines or fewer. Move parts of a longer one into functions with their own names.

**Warning**

Off in `*.spec.ts`

**Options**

```json
[
  {
    "max": 50,
    "skipBlankLines": true,
    "skipComments": true
  }
]
```

**Wrong**

```ts
export function addRoutes(router: Router): void {
  router.add('/cart/step-1');
  router.add('/cart/step-2');
  router.add('/cart/step-3');
  router.add('/cart/step-4');
  router.add('/cart/step-5');
  router.add('/cart/step-6');
  router.add('/cart/step-7');
  router.add('/cart/step-8');
  router.add('/cart/step-9');
```

… and 52 more lines.

**Right**

```ts
export function addRoutes(router: Router): void {
  addCartRoutes(router);
  addOrderRoutes(router);
}

function addCartRoutes(router: Router): void {
  router.add('/cart/step-1');
  router.add('/cart/step-2');
  router.add('/cart/step-3');
  router.add('/cart/step-4');
```

… and 60 more lines.

Blank lines and comments do not count.

[Rule documentation](https://eslint.org/docs/latest/rules/max-lines-per-function)

### `max-params`

Give a function at most 4 parameters. Pass one object when it needs more values.

**Warning**

**Options**

```json
[
  4
]
```

**Wrong**

```ts
export const addressOf = (
  name: string,
  street: string,
  zip: string,
  city: string,
  country: string
): string => [name, street, zip, city, country].join(', ');
```

**Right**

```ts
type Address = {
  readonly name: string;
  readonly street: string;
  readonly zip: string;
  readonly city: string;
  readonly country: string;
};

export const addressOf = (address: Address): string => {
  const { name, street, zip, city, country } = address;

  return [name, street, zip, city, country].join(', ');
};
```

[Rule documentation](https://eslint.org/docs/latest/rules/max-params)

### `no-alert`

Show messages and questions in the page instead of using `alert`, `confirm` or `prompt`, which block the whole page.

**Error**

**Wrong**

```ts
export const showSaved = (): void => {
  alert('Order saved');
};
```

**Right**

```ts
export const showSaved = (status: HTMLElement): void => {
  status.textContent = 'Order saved';
};
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-alert)

### `no-console`

Remove `console.log` and other debug output before you commit. Only `console.warn` and `console.error` are allowed.

**Warning**

**Options**

```json
[
  {
    "allow": [
      "warn",
      "error"
    ]
  }
]
```

**Wrong**

```ts
export const parsePrice = (text: string): number => {
  console.log('price', text);

  return Number(text);
};
```

**Right**

```ts
export const parsePrice = (text: string): number => {
  return Number(text);
};
```

If users or operators need the message, write it with `console.warn` or `console.error`.

[Rule documentation](https://eslint.org/docs/latest/rules/no-console)

### `no-constructor-return`

Do not return a value from a constructor. `new` then gives that value instead of the new object.

**Error**

**Wrong**

```ts
const defaultCart = { total: 0 };

export class Cart {
  total = 10;

  constructor() {
    return defaultCart;
  }
}
```

**Right**

```ts
export class Cart {
  total = 10;
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-constructor-return)

### `no-debugger`

Remove `debugger` statements before you commit. They stop the program when the developer tools are open.

**Error**

**Wrong**

```ts
export const addTax = (price: number): number => {
  debugger;

  return price * 1.2;
};
```

**Right**

```ts
export const addTax = (price: number): number => {
  return price * 1.2;
};
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-debugger)

### `no-else-return`

Leave out `else` and `else if` after an `if` that returns. The code below runs only when the `if` did not return.

**Error**

**Options**

```json
[
  {
    "allowElseIf": false
  }
]
```

**Wrong**

```ts
export const shippingOf = (total: number): number => {
  if (total > 100) {
    return 0;
  } else {
    return 5;
  }
};
```

**Right**

```ts
export const shippingOf = (total: number): number => {
  if (total > 100) {
    return 0;
  }

  return 5;
};
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-else-return)

### `no-eval`

Do not run text as code with `eval()`. Text from a user could then run anything.

**Error**

**Wrong**

```ts
export const totalOf = (formula: string): unknown => eval(formula);
```

**Right**

```ts
export const totalOf = (prices: number[]): number => prices.reduce((sum, price) => sum + price, 0);
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-eval)

### `no-lonely-if`

Write `else if` when an `else` block holds nothing but an `if` statement.

**Error**

**Wrong**

```ts
export const showStock = (label: HTMLElement, count: number): void => {
  if (count > 10) {
    label.textContent = 'In stock';
  } else {
    if (count > 0) {
      label.textContent = 'Almost sold out';
    }
  }
};
```

**Right**

```ts
export const showStock = (label: HTMLElement, count: number): void => {
  if (count > 10) {
    label.textContent = 'In stock';
  } else if (count > 0) {
    label.textContent = 'Almost sold out';
  }
};
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-lonely-if)

### `no-multi-assign`

Write one assignment per statement instead of `a = b = c`.

**Error**

**Wrong**

```ts
export const clearForm = (form: HTMLFormElement): void => {
  form.title = form.name = '';
};
```

**Right**

```ts
export const clearForm = (form: HTMLFormElement): void => {
  form.title = '';
  form.name = '';
};
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-multi-assign)

### `no-nested-ternary`

Do not put a ternary (`a ? b : c`) inside another one. Use `if` statements with an early `return`.

**Error**

**Wrong**

```ts
export const sizeOf = (weight: number): string => {
  return weight > 20 ? 'large' : weight > 5 ? 'medium' : 'small';
};
```

**Right**

```ts
export const sizeOf = (weight: number): string => {
  if (weight > 20) return 'large';

  if (weight > 5) return 'medium';

  return 'small';
};
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-nested-ternary)

### `no-object-constructor`

Create an empty object with `{}` instead of `new Object()`.

**Error**

**Wrong**

```ts
export const filters = new Object();
```

**Right**

```ts
export const filters = {};
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-object-constructor)

### `no-param-reassign`

Do not assign a new value to a parameter. Put the new value in a constant with its own name.

**Error**

**Wrong**

```ts
export const greet = (name: string): string => {
  name = name.trim();

  return `Hello ${name}`;
};
```

**Right**

```ts
export const greet = (name: string): string => {
  const trimmedName = name.trim();

  return `Hello ${trimmedName}`;
};
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-param-reassign)

### `no-self-compare`

Do not compare a value with itself. It is usually a typing mistake. To find `NaN`, use `Number.isNaN()`.

**Error**

**Wrong**

```ts
export const isSameOrder = (id: number, otherId: number): boolean => id === id;
```

**Right**

```ts
export const isSameOrder = (id: number, otherId: number): boolean => id === otherId;
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-self-compare)

### `no-underscore-dangle`

Do not start or end a name with `_`. Mark a class member as `private` instead.

**Error**

**Wrong**

```ts
export class Counter {
  private _count = 0;

  increase(): void {
    this._count += 1;
  }
}
```

**Right**

```ts
export class Counter {
  private count = 0;

  increase(): void {
    this.count += 1;
  }
}
```

For a class member the report is on the line that uses it, here `this._count`, not on its declaration.

[Rule documentation](https://eslint.org/docs/latest/rules/no-underscore-dangle)

### `no-unreachable-loop`

Do not write a loop that always stops in its first round. Check each item, or take the first one without a loop.

**Error**

**Wrong**

```ts
export const hasPaidOrder = (states: string[]): boolean => {
  for (const state of states) {
    return state === 'paid';
  }

  return false;
};
```

**Right**

```ts
export const hasPaidOrder = (states: string[]): boolean => {
  for (const state of states) {
    if (state === 'paid') return true;
  }

  return false;
};
```

Wrong looks only at the first order.

[Rule documentation](https://eslint.org/docs/latest/rules/no-unreachable-loop)

### `no-useless-assignment`

Do not assign a value that is replaced or dropped before anything reads it.

**Error**

**Wrong**

```ts
export const labelOf = (isPaid: boolean): string => {
  let label = '';

  label = isPaid ? 'Paid' : 'Open';

  return label;
};
```

**Right**

```ts
export const labelOf = (isPaid: boolean): string => {
  const label = isPaid ? 'Paid' : 'Open';

  return label;
};
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-useless-assignment)

### `no-useless-concat`

Write one text instead of joining two fixed texts with `+`.

**Error**

**Wrong**

```ts
export const message = 'Your order ' + 'is on its way';
```

**Right**

```ts
export const message = 'Your order is on its way';
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-useless-concat)

### `no-var`

Use `const` or `let` instead of `var`. A `var` is also visible outside the block it is written in.

**Error**

**Wrong**

```ts
export var pageSize = 20;
```

**Right**

```ts
export const pageSize = 20;
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-var)

### `object-shorthand`

Use the short form in object literals: `name` instead of `name: name`, and `save() {}` instead of `save: function () {}`.

**Error**

**Wrong**

```ts
export const createUser = (name: string): object => {
  return {
    name: name,
    greet: function () {
      return 'Hello';
    }
  };
};
```

**Right**

```ts
export const createUser = (name: string): object => {
  return {
    name,
    greet() {
      return 'Hello';
    }
  };
};
```

[Rule documentation](https://eslint.org/docs/latest/rules/object-shorthand)

### `prefer-arrow-callback`

Pass an arrow function as a callback, not a `function`.

**Error**

**Wrong**

```ts
export const trimAll = (names: string[]): string[] => {
  return names.map(function (name) {
    return name.trim();
  });
};
```

**Right**

```ts
export const trimAll = (names: string[]): string[] => {
  return names.map((name) => name.trim());
};
```

[Rule documentation](https://eslint.org/docs/latest/rules/prefer-arrow-callback)

### `prefer-const`

Use `const` for a variable that never gets a new value.

**Error**

**Options**

```json
[
  {
    "destructuring": "all",
    "ignoreReadBeforeAssign": false
  }
]
```

**Wrong**

```ts
export const totalOf = (price: number, count: number): number => {
  let total = price * count;

  return total;
};
```

**Right**

```ts
export const totalOf = (price: number, count: number): number => {
  const total = price * count;

  return total;
};
```

A destructuring such as `let { price, count } = item` is reported only if none of its variables gets a new value.

[Rule documentation](https://eslint.org/docs/latest/rules/prefer-const)

### `prefer-template`

Build text from variables with a template literal, not with `+`.

**Error**

**Wrong**

```ts
export const greet = (name: string): string => 'Hello ' + name + '!';
```

**Right**

```ts
export const greet = (name: string): string => `Hello ${name}!`;
```

[Rule documentation](https://eslint.org/docs/latest/rules/prefer-template)

### `radix`

Give `parseInt` the number base as its second argument, usually `10`. Without it, text that starts with `0x` is read as a hexadecimal number.

**Error**

**Wrong**

```ts
export const pageOf = (text: string): number => parseInt(text);
```

**Right**

```ts
export const pageOf = (text: string): number => parseInt(text, 10);
```

[Rule documentation](https://eslint.org/docs/latest/rules/radix)

### `sort-imports`

Sort the names inside the braces of an import: names that start with a capital letter first, then the others, each group from A to Z.

**Error**

**Options**

```json
[
  {
    "allowSeparatedGroups": true,
    "ignoreCase": false,
    "ignoreDeclarationSort": true,
    "ignoreMemberSort": false,
    "memberSyntaxSortOrder": [
      "none",
      "all",
      "multiple",
      "single"
    ]
  }
]
```

**Wrong**

```ts
import { map, filter, Subject } from 'rxjs';
```

**Right**

```ts
import { Subject, filter, map } from 'rxjs';
```

This rule does not check the order of the import lines themselves.

[Rule documentation](https://eslint.org/docs/latest/rules/sort-imports)

### `yoda`

In a comparison, write the variable first and the fixed value second.

**Error**

**Wrong**

```ts
export const isPaid = (status: string): boolean => 'paid' === status;
```

**Right**

```ts
export const isPaid = (status: string): boolean => status === 'paid';
```

[Rule documentation](https://eslint.org/docs/latest/rules/yoda)

## From eslint-plugin-import-x `recommended`

### `import-x/default`

Import without braces only from a file that has an `export default`. Put braces around the name of any other export.

**Error**

**Wrong**

`cart.js`

```js
import formatPrice from './price';

export const total = formatPrice(20);
```

`price.js`

```js
export const formatPrice = (price) => `${price} EUR`;
```

**Right**

`cart.js`

```js
import { formatPrice } from './price';

export const total = formatPrice(20);
```

`price.js`

```js
export const formatPrice = (price) => `${price} EUR`;
```

[Rule documentation](https://github.com/un-ts/eslint-plugin-import-x/blob/v4.20.3/docs/rules/default.md)

### `import-x/export`

Export each name only once from a file. When two files export the same name, give one of them a new name.

**Error**

**Wrong**

`index.js`

```js
export * from './cart';

export * from './order';
```

`cart.js`

```js
export const total = 20;
```

`order.js`

```js
export const total = 35;
```

**Right**

`index.js`

```js
export * from './cart';

export * from './order';
```

`cart.js`

```js
export const cartTotal = 20;
```

`order.js`

```js
export const orderTotal = 35;
```

[Rule documentation](https://github.com/un-ts/eslint-plugin-import-x/blob/v4.20.3/docs/rules/export.md)

### `import-x/named`

Import only names that the other file exports. Check the name for typos, or add the missing export.

**Error**

**Wrong**

`cart.js`

```js
import { formatPrise } from './price';

export const total = formatPrise(20);
```

`price.js`

```js
export const formatPrice = (price) => `${price} EUR`;
```

**Right**

`cart.js`

```js
import { formatPrice } from './price';

export const total = formatPrice(20);
```

`price.js`

```js
export const formatPrice = (price) => `${price} EUR`;
```

[Rule documentation](https://github.com/un-ts/eslint-plugin-import-x/blob/v4.20.3/docs/rules/named.md)

### `import-x/namespace`

After `import * as name`, use only members that the other file exports.

**Error**

**Wrong**

`cart.js`

```js
import * as price from './price';

export const total = price.formatPrise(20);
```

`price.js`

```js
export const formatPrice = (price) => `${price} EUR`;
```

**Right**

`cart.js`

```js
import * as price from './price';

export const total = price.formatPrice(20);
```

`price.js`

```js
export const formatPrice = (price) => `${price} EUR`;
```

[Rule documentation](https://github.com/un-ts/eslint-plugin-import-x/blob/v4.20.3/docs/rules/namespace.md)

### `import-x/no-duplicates`

Import everything you need from one file in a single statement.

**Warning**

**Wrong**

`cart.js`

```js
import { formatPrice } from './price';
import { TAX } from './price';

export const total = formatPrice(20 * TAX);
```

`price.js`

```js
export const TAX = 1.2;

export const formatPrice = (price) => `${price} EUR`;
```

**Right**

`cart.js`

```js
import { TAX, formatPrice } from './price';

export const total = formatPrice(20 * TAX);
```

`price.js`

```js
export const TAX = 1.2;

export const formatPrice = (price) => `${price} EUR`;
```

[Rule documentation](https://github.com/un-ts/eslint-plugin-import-x/blob/v4.20.3/docs/rules/no-duplicates.md)

### `import-x/no-named-as-default`

Do not give a default import the name of another export of the same file. Add braces to get that export, or choose another name for the default one.

**Warning**

**Wrong**

`cart.js`

```js
import formatPrice from './price';

export const total = formatPrice(20);
```

`price.js`

```js
export const formatPrice = (price) => `${price} EUR`;

const formats = { formatPrice };

export default formats;
```

**Right**

`cart.js`

```js
import { formatPrice } from './price';

export const total = formatPrice(20);
```

`price.js`

```js
export const formatPrice = (price) => `${price} EUR`;

const formats = { formatPrice };

export default formats;
```

[Rule documentation](https://github.com/un-ts/eslint-plugin-import-x/blob/v4.20.3/docs/rules/no-named-as-default.md)

### `import-x/no-named-as-default-member`

When a file exports a name directly, import that name with braces instead of reading it from the default export.

**Warning**

**Wrong**

`cart.js`

```js
import formats from './price';

export const total = formats.formatPrice(20);
```

`price.js`

```js
export const formatPrice = (price) => `${price} EUR`;

const formats = { formatPrice };

export default formats;
```

**Right**

`cart.js`

```js
import { formatPrice } from './price';

export const total = formatPrice(20);
```

`price.js`

```js
export const formatPrice = (price) => `${price} EUR`;

const formats = { formatPrice };

export default formats;
```

[Rule documentation](https://github.com/un-ts/eslint-plugin-import-x/blob/v4.20.3/docs/rules/no-named-as-default-member.md)

### `import-x/no-self-import`

Do not import a file into itself. Use the name directly, it is already there.

**Warning**

**Wrong**

`price.js`

```js
import * as prices from './price';

export const TAX = 1.2;

export const withTax = (price) => price * prices.TAX;
```

**Right**

`price.js`

```js
export const TAX = 1.2;

export const withTax = (price) => price * TAX;
```

[Rule documentation](https://github.com/un-ts/eslint-plugin-import-x/blob/v4.20.3/docs/rules/no-self-import.md)

### `import-x/no-unresolved`

Import only files and packages that exist. Check the path for typos, or install the missing package.

**Error**

**Wrong**

`cart.js`

```js
import { formatPrice } from './prices';

export const total = formatPrice(20);
```

`price.js`

```js
export const formatPrice = (price) => `${price} EUR`;
```

**Right**

`cart.js`

```js
import { formatPrice } from './price';

export const total = formatPrice(20);
```

`price.js`

```js
export const formatPrice = (price) => `${price} EUR`;
```

[Rule documentation](https://github.com/un-ts/eslint-plugin-import-x/blob/v4.20.3/docs/rules/no-unresolved.md)

## From @stylistic `recommended`

### `@stylistic/arrow-parens`

Leave out the parentheses around a single untyped parameter when the arrow function returns an expression. Keep them when the body is a block with braces.

**Error**

**Options**

```json
[
  "as-needed",
  {
    "requireForBlockBody": true
  }
]
```

**Wrong**

```ts
const names = products.map((product) => product.name)

products.forEach(product => {
  ship(product)
})
```

**Right**

```ts
const names = products.map(product => product.name)

products.forEach((product) => {
  ship(product)
})
```

A parameter with a type, such as `(product: Product) => product.name`, always needs its parentheses.

[Rule documentation](https://eslint.style/rules/arrow-parens)

### `@stylistic/arrow-spacing`

Put a space before and after `=>`.

**Error**

**Wrong**

```ts
const addTax = (price: number)=>price * 1.2
```

**Right**

```ts
const addTax = (price: number) => price * 1.2
```

[Rule documentation](https://eslint.style/rules/arrow-spacing)

### `@stylistic/block-spacing`

Put a space after `{` and before `}` when a block is on one line.

**Error**

**Wrong**

```ts
class Cart {
  items: Product[] = []
  clear() {this.items = []}
}
```

**Right**

```ts
class Cart {
  items: Product[] = []
  clear() { this.items = [] }
}
```

[Rule documentation](https://eslint.style/rules/block-spacing)

### `@stylistic/brace-style`

Put `else`, `catch` and `finally` on a new line, not behind the closing brace.

**Error**

**Options**

```json
[
  "stroustrup",
  {
    "allowSingleLine": true
  }
]
```

**Wrong**

```ts
if (isPaid) {
  ship(order)
} else {
  remind(order)
}
```

**Right**

```ts
if (isPaid) {
  ship(order)
}
else {
  remind(order)
}
```

[Rule documentation](https://eslint.style/rules/brace-style)

### `@stylistic/comma-dangle`

Do not put a comma after the last item.

**Error**

**Wrong**

```ts
const product = {
  name: 'Mug',
  price: 12,
}
```

**Right**

```ts
const product = {
  name: 'Mug',
  price: 12
}
```

[Rule documentation](https://eslint.style/rules/comma-dangle)

### `@stylistic/comma-spacing`

Put a space after a comma and none before it.

**Error**

**Wrong**

```ts
const sizes = ['S' ,'M','L']
```

**Right**

```ts
const sizes = ['S', 'M', 'L']
```

[Rule documentation](https://eslint.style/rules/comma-spacing)

### `@stylistic/comma-style`

Put the comma at the end of the line, not at the start of the next one.

**Error**

**Wrong**

```ts
const product = {
  name: 'Mug'
  , price: 12
}
```

**Right**

```ts
const product = {
  name: 'Mug',
  price: 12
}
```

[Rule documentation](https://eslint.style/rules/comma-style)

### `@stylistic/computed-property-spacing`

Do not put spaces inside the square brackets of a property.

**Error**

**Wrong**

```ts
const price = prices[ size ]
```

**Right**

```ts
const price = prices[size]
```

[Rule documentation](https://eslint.style/rules/computed-property-spacing)

### `@stylistic/dot-location`

When a chain continues on a new line, start that line with the dot.

**Error**

**Wrong**

```ts
const names = products.
  filter(isAvailable).
  map(getName)
```

**Right**

```ts
const names = products
  .filter(isAvailable)
  .map(getName)
```

[Rule documentation](https://eslint.style/rules/dot-location)

### `@stylistic/eol-last`

End every file with a line break.

**Error**

**Wrong**

```ts
export const shopName = 'Mugs'
```

**Right**

```ts
export const shopName = 'Mugs'
```

Both sides look the same here. In Wrong the file ends right after the last quote, in Right a line break follows it.

[Rule documentation](https://eslint.style/rules/eol-last)

### `@stylistic/generator-star-spacing`

In a generator function, put the `*` right after `function` and a space after it.

**Error**

**Options**

```json
[
  {
    "before": false,
    "after": true
  }
]
```

**Wrong**

```ts
function *pageNumbers() {
  yield 1
}
```

**Right**

```ts
function* pageNumbers() {
  yield 1
}
```

[Rule documentation](https://eslint.style/rules/generator-star-spacing)

### `@stylistic/indent`

Indent each level with two spaces, also `case` inside `switch`.

**Error**

**Options**

```json
[
  2,
  {
    "SwitchCase": 1,
    "VariableDeclarator": 1,
    "outerIIFEBody": 1,
    "assignmentOperator": 1,
    "FunctionDeclaration": {
      "parameters": 1,
      "body": 1,
      "returnType": 1
    },
    "FunctionExpression": {
      "parameters": 1,
      "body": 1,
      "returnType": 1
    },
    "StaticBlock": {
      "body": 1
    },
    "CallExpression": {
      "arguments": 1
    },
    "MemberExpression": 1,
    "ArrayExpression": 1,
    "ObjectExpression": 1,
    "ImportDeclaration": 1,
    "flatTernaryExpressions": false,
    "offsetTernaryExpressions": true,
    "ignoredNodes": [
      "TSTypeParameterInstantiation",
      "FunctionExpression > .params > :matches(Decorator, :not(:first-child))"
    ],
    "ignoreComments": false,
    "tabLength": 4
  }
]
```

**Wrong**

```ts
function shippingCost(country: string) {
    switch (country) {
    case 'DE':
        return 5
    default:
        return 15
    }
}
```

**Right**

```ts
function shippingCost(country: string) {
  switch (country) {
    case 'DE':
      return 5
    default:
      return 15
  }
}
```

[Rule documentation](https://eslint.style/rules/indent)

### `@stylistic/indent-binary-ops`

When an expression with operators such as `&&` or `+` runs over several lines, indent the lines after the first by two spaces and keep them in line with each other.

**Error**

**Wrong**

```ts
const canOrder = hasAddress
  && hasPayment
    && isInStock
```

**Right**

```ts
const canOrder = hasAddress
  && hasPayment
  && isInStock
```

[Rule documentation](https://eslint.style/rules/indent-binary-ops)

### `@stylistic/jsx-closing-bracket-location`

When the props of a JSX tag are on several lines, put the closing `>` or `/>` on its own line, in line with the start of the tag.

**Error**

**Wrong**

`product.js`

```js
const photo = (
  <img
    src={url}
    alt="Mug" />
)
```

**Right**

`product.js`

```js
const photo = (
  <img
    src={url}
    alt="Mug"
  />
)
```

[Rule documentation](https://eslint.style/rules/jsx-closing-bracket-location)

### `@stylistic/jsx-closing-tag-location`

When a JSX element runs over several lines, put the closing tag on its own line, in line with the opening tag.

**Error**

**Wrong**

`product.js`

```js
const message = (
  <p>
    Sold out
    </p>
)
```

**Right**

`product.js`

```js
const message = (
  <p>
    Sold out
  </p>
)
```

[Rule documentation](https://eslint.style/rules/jsx-closing-tag-location)

### `@stylistic/jsx-curly-brace-presence`

Write plain text in JSX without curly braces. Put curly braces around an element that is passed as a prop.

**Error**

**Options**

```json
[
  {
    "props": "never",
    "children": "never",
    "propElementValues": "always"
  }
]
```

**Wrong**

`product.js`

```js
const label = <p className={'price'}>{'Sold out'}</p>
const button = <Button icon=<Star /> />
```

**Right**

`product.js`

```js
const label = <p className="price">Sold out</p>
const button = <Button icon={<Star />} />
```

[Rule documentation](https://eslint.style/rules/jsx-curly-brace-presence)

### `@stylistic/jsx-curly-newline`

In JSX, put a line break after `{` and before `}`, or at neither of them.

**Error**

**Wrong**

`product.js`

```js
const label = (
  <p>
    {price
    }
  </p>
)
```

**Right**

`product.js`

```js
const label = (
  <p>
    {price}
  </p>
)
```

[Rule documentation](https://eslint.style/rules/jsx-curly-newline)

### `@stylistic/jsx-curly-spacing`

Do not put spaces inside curly braces in JSX.

**Error**

**Options**

```json
[
  "never"
]
```

**Wrong**

`product.js`

```js
const photo = <img src={ url } />
```

**Right**

`product.js`

```js
const photo = <img src={url} />
```

[Rule documentation](https://eslint.style/rules/jsx-curly-spacing)

### `@stylistic/jsx-equals-spacing`

Do not put spaces around the `=` of a JSX prop.

**Error**

**Wrong**

`product.js`

```js
const photo = <img src = {url} />
```

**Right**

`product.js`

```js
const photo = <img src={url} />
```

[Rule documentation](https://eslint.style/rules/jsx-equals-spacing)

### `@stylistic/jsx-first-prop-new-line`

When a JSX tag with several props runs over more than one line, put the first prop on a new line too.

**Error**

**Wrong**

`product.js`

```js
const photo = (
  <img src={url}
    alt="Mug"
  />
)
```

**Right**

`product.js`

```js
const photo = (
  <img
    src={url}
    alt="Mug"
  />
)
```

[Rule documentation](https://eslint.style/rules/jsx-first-prop-new-line)

### `@stylistic/jsx-function-call-newline`

When a JSX element passed to a function runs over several lines, put a line break before and after it.

**Error**

**Wrong**

`product.js`

```js
render(<Cart>
  <Total />
</Cart>)
```

**Right**

`product.js`

```js
render(
  <Cart>
    <Total />
  </Cart>
)
```

[Rule documentation](https://eslint.style/rules/jsx-function-call-newline)

### `@stylistic/jsx-indent-props`

Indent JSX props on their own lines by two spaces from the start of the tag.

**Error**

**Options**

```json
[
  2
]
```

**Wrong**

`product.js`

```js
const photo = (
  <img
      src={url}
      alt="Mug"
  />
)
```

**Right**

`product.js`

```js
const photo = (
  <img
    src={url}
    alt="Mug"
  />
)
```

[Rule documentation](https://eslint.style/rules/jsx-indent-props)

### `@stylistic/jsx-max-props-per-line`

When a JSX tag runs over several lines, put each prop on its own line.

**Error**

**Options**

```json
[
  {
    "maximum": 1,
    "when": "multiline"
  }
]
```

**Wrong**

`product.js`

```js
const photo = (
  <img
    src={url} alt="Mug"
  />
)
```

**Right**

`product.js`

```js
const photo = (
  <img
    src={url}
    alt="Mug"
  />
)
```

[Rule documentation](https://eslint.style/rules/jsx-max-props-per-line)

### `@stylistic/jsx-one-expression-per-line`

Put each JSX element or expression on its own line. A single child may stay on the line of its parent.

**Error**

**Options**

```json
[
  {
    "allow": "single-child"
  }
]
```

**Wrong**

`product.js`

```js
const total = (
  <p>
    <b>Total</b> {price}
  </p>
)
```

**Right**

`product.js`

```js
const total = (
  <p>
    <b>Total</b>
    {' '}
    {price}
  </p>
)
```

`{' '}` keeps the space between the two, because JSX drops line breaks.

[Rule documentation](https://eslint.style/rules/jsx-one-expression-per-line)

### `@stylistic/jsx-quotes`

Put JSX prop values in double quotes.

**Error**

**Wrong**

`product.js`

```js
const photo = <img alt='Mug' />
```

**Right**

`product.js`

```js
const photo = <img alt="Mug" />
```

[Rule documentation](https://eslint.style/rules/jsx-quotes)

### `@stylistic/jsx-tag-spacing`

Put a space before `/>` in a JSX tag, and no other spaces next to `<`, `>` or `</`.

**Error**

**Options**

```json
[
  {
    "closingSlash": "never",
    "beforeSelfClosing": "always",
    "afterOpening": "never",
    "beforeClosing": "never"
  }
]
```

**Wrong**

`product.js`

```js
const photo = <img alt="Mug"/>
const label = <p >Sold out</p>
```

**Right**

`product.js`

```js
const photo = <img alt="Mug" />
const label = <p>Sold out</p>
```

[Rule documentation](https://eslint.style/rules/jsx-tag-spacing)

### `@stylistic/jsx-wrap-multilines`

Put parentheses around JSX that runs over several lines, with a line break after `(` and before `)`.

**Error**

**Options**

```json
[
  {
    "declaration": "parens-new-line",
    "assignment": "parens-new-line",
    "return": "parens-new-line",
    "arrow": "parens-new-line",
    "condition": "parens-new-line",
    "logical": "parens-new-line",
    "prop": "parens-new-line",
    "propertyValue": "parens-new-line"
  }
]
```

**Wrong**

`product.js`

```js
const message = <p>
  Sold out
</p>
```

**Right**

`product.js`

```js
const message = (
  <p>
    Sold out
  </p>
)
```

[Rule documentation](https://eslint.style/rules/jsx-wrap-multilines)

### `@stylistic/key-spacing`

Put a space after the colon of a property and none before it.

**Error**

**Options**

```json
[
  {
    "afterColon": true,
    "beforeColon": false
  }
]
```

**Wrong**

```ts
const product = { name:'Mug', price : 12 }
```

**Right**

```ts
const product = { name: 'Mug', price: 12 }
```

[Rule documentation](https://eslint.style/rules/key-spacing)

### `@stylistic/keyword-spacing`

Put a space before and after keywords such as `if`, `else` and `return`.

**Error**

**Wrong**

```ts
if(isPaid) ship(order)
```

**Right**

```ts
if (isPaid) ship(order)
```

[Rule documentation](https://eslint.style/rules/keyword-spacing)

### `@stylistic/lines-between-class-members`

Put an empty line after each class member that takes more than one line.

**Error**

**Options**

```json
[
  "always",
  {
    "exceptAfterOverload": true,
    "exceptAfterSingleLine": true
  }
]
```

**Wrong**

```ts
class Cart {
  items: Product[] = []
  add(product: Product) {
    this.items.push(product)
  }
  clear() {
    this.items = []
  }
}
```

**Right**

```ts
class Cart {
  items: Product[] = []
  add(product: Product) {
    this.items.push(product)
  }

  clear() {
    this.items = []
  }
}
```

No empty line is needed after a member on one line, such as `items`.

[Rule documentation](https://eslint.style/rules/lines-between-class-members)

### `@stylistic/list-style`

Put spaces inside the braces of objects and none inside square brackets or parentheses. If the first item starts on a new line, put every item and the closing bracket on a new line too.

**Error**

**Wrong**

```ts
const product = {name: 'Mug', price: 12}
const sizes = [ 'S', 'M' ]
const colors = [
  'red', 'blue']
```

**Right**

```ts
const product = { name: 'Mug', price: 12 }
const sizes = ['S', 'M']
const colors = [
  'red',
  'blue'
]
```

[Rule documentation](https://eslint.style/rules/list-style)

### `@stylistic/max-statements-per-line`

Write each statement on its own line.

**Error**

**Wrong**

```ts
pay(order); ship(order)
```

**Right**

```ts
pay(order)
ship(order)
```

[Rule documentation](https://eslint.style/rules/max-statements-per-line)

### `@stylistic/member-delimiter-style`

In a type or interface, write no `;` or `,` after members on their own lines. Separate members on one line with commas.

**Error**

**Options**

```json
[
  {
    "multiline": {
      "delimiter": "none",
      "requireLast": false
    },
    "singleline": {
      "delimiter": "comma",
      "requireLast": false
    },
    "multilineDetection": "brackets",
    "overrides": {
      "interface": {
        "multiline": {
          "delimiter": "none",
          "requireLast": false
        }
      }
    }
  }
]
```

**Wrong**

```ts
type Product = {
  name: string;
  price: number;
}

type Size = { width: number; height: number }
```

**Right**

```ts
type Product = {
  name: string
  price: number
}

type Size = { width: number, height: number }
```

[Rule documentation](https://eslint.style/rules/member-delimiter-style)

### `@stylistic/multiline-ternary`

When a ternary runs over several lines, start a new line before both `?` and `:`.

**Error**

**Options**

```json
[
  "always-multiline"
]
```

**Wrong**

```ts
const label = isPaid ? 'Paid'
  : 'Open'
```

**Right**

```ts
const label = isPaid
  ? 'Paid'
  : 'Open'
```

[Rule documentation](https://eslint.style/rules/multiline-ternary)

### `@stylistic/new-parens`

Write parentheses after the class name in `new`, also without arguments.

**Error**

**Wrong**

```ts
const createdAt = new Date
```

**Right**

```ts
const createdAt = new Date()
```

[Rule documentation](https://eslint.style/rules/new-parens)

### `@stylistic/no-extra-parens`

Do not wrap a function in parentheses when they change nothing. Parentheses around other expressions are not checked.

**Error**

**Options**

```json
[
  "functions"
]
```

**Wrong**

```ts
const addTax = ((price: number) => price * 1.2)
```

**Right**

```ts
const addTax = (price: number) => price * 1.2
```

[Rule documentation](https://eslint.style/rules/no-extra-parens)

### `@stylistic/no-floating-decimal`

Write a digit before and after the decimal point.

**Error**

**Wrong**

```ts
const discount = .5
const price = 12.
```

**Right**

```ts
const discount = 0.5
const price = 12.0
```

[Rule documentation](https://eslint.style/rules/no-floating-decimal)

### `@stylistic/no-mixed-operators`

Use parentheses when an expression mixes `&&` with `||`, so the order is clear. The same goes for mixed comparisons, and for `in` with `instanceof`.

**Error**

**Options**

```json
[
  {
    "groups": [
      [
        "==",
        "!=",
        "===",
        "!==",
        ">",
        ">=",
        "<",
        "<="
      ],
      [
        "&&",
        "||"
      ],
      [
        "in",
        "instanceof"
      ]
    ],
    "allowSamePrecedence": true
  }
]
```

**Wrong**

```ts
const isFree = isMember || hasCoupon && total > 50
```

**Right**

```ts
const isFree = isMember || (hasCoupon && total > 50)
```

[Rule documentation](https://eslint.style/rules/no-mixed-operators)

### `@stylistic/no-mixed-spaces-and-tabs`

Do not mix spaces and tabs in the indentation of a line.

**Error**

**Wrong**

```ts
if (isPaid) {
  	ship(order)
}
```

**Right**

```ts
if (isPaid) {
  ship(order)
}
```

In Wrong the second line starts with two spaces and a tab, in Right with two spaces.

[Rule documentation](https://eslint.style/rules/no-mixed-spaces-and-tabs)

### `@stylistic/no-multi-spaces`

Use one space between words and symbols, also before a comment at the end of a line. Do not line up values with extra spaces.

**Error**

**Wrong**

```ts
const name     = 'Mug'
const currency = 'EUR'
```

**Right**

```ts
const name = 'Mug'
const currency = 'EUR'
```

[Rule documentation](https://eslint.style/rules/no-multi-spaces)

### `@stylistic/no-multiple-empty-lines`

Use at most one empty line in a row, and none at the start or end of a file.

**Error**

**Options**

```json
[
  {
    "max": 1,
    "maxBOF": 0,
    "maxEOF": 0
  }
]
```

**Wrong**

```ts
pay(order)


ship(order)
```

**Right**

```ts
pay(order)

ship(order)
```

[Rule documentation](https://eslint.style/rules/no-multiple-empty-lines)

### `@stylistic/no-tabs`

Do not use tab characters, not even for indentation. Use spaces.

**Error**

**Wrong**

```ts
if (isPaid) {
	ship(order)
}
```

**Right**

```ts
if (isPaid) {
  ship(order)
}
```

In Wrong the second line starts with a tab, in Right with two spaces.

[Rule documentation](https://eslint.style/rules/no-tabs)

### `@stylistic/no-trailing-spaces`

Do not leave spaces or tabs at the end of a line, also not on empty lines or in comments.

**Error**

**Wrong**

```ts
const name = 'Mug'  
const price = 12
```

**Right**

```ts
const name = 'Mug'
const price = 12
```

Both sides look the same here. In Wrong the first line ends with two spaces.

[Rule documentation](https://eslint.style/rules/no-trailing-spaces)

### `@stylistic/no-whitespace-before-property`

Do not put a space around the dot of a property, or before its square bracket.

**Error**

**Wrong**

```ts
const name = product. name
const price = prices [size]
```

**Right**

```ts
const name = product.name
const price = prices[size]
```

[Rule documentation](https://eslint.style/rules/no-whitespace-before-property)

### `@stylistic/operator-linebreak`

When an expression continues on a new line, start that line with the operator.

**Error**

**Options**

```json
[
  "before"
]
```

**Wrong**

```ts
const total = price +
  shipping
```

**Right**

```ts
const total = price
  + shipping
```

[Rule documentation](https://eslint.style/rules/operator-linebreak)

### `@stylistic/padded-blocks`

Do not put an empty line at the start or end of a block, class or `switch`.

**Error**

**Options**

```json
[
  {
    "blocks": "never",
    "classes": "never",
    "switches": "never"
  },
  {
    "allowSingleLineBlocks": false
  }
]
```

**Wrong**

```ts
if (isPaid) {

  ship(order)

}
```

**Right**

```ts
if (isPaid) {
  ship(order)
}
```

[Rule documentation](https://eslint.style/rules/padded-blocks)

### `@stylistic/quote-props`

Write property names without quotes. If one name in an object needs quotes, put quotes around all of them.

**Error**

**Options**

```json
[
  "consistent-as-needed"
]
```

**Wrong**

```ts
const product = { 'name': 'Mug', 'price': 12 }

const headers = {
  accept: 'text/html',
  'content-type': 'application/json'
}
```

**Right**

```ts
const product = { name: 'Mug', price: 12 }

const headers = {
  'accept': 'text/html',
  'content-type': 'application/json'
}
```

[Rule documentation](https://eslint.style/rules/quote-props)

### `@stylistic/quotes`

Put strings in single quotes, also when the text contains one. Backticks are allowed.

**Error**

**Options**

```json
[
  "single",
  {
    "allowTemplateLiterals": "always",
    "avoidEscape": false,
    "ignoreStringLiterals": false
  }
]
```

**Wrong**

```ts
const name = "Mug"
const message = "It's sold out"
```

**Right**

```ts
const name = 'Mug'
const message = 'It\'s sold out'
```

[Rule documentation](https://eslint.style/rules/quotes)

### `@stylistic/rest-spread-spacing`

Do not put a space after `...`.

**Error**

**Wrong**

```ts
const sizes = [... defaultSizes, 'XL']
```

**Right**

```ts
const sizes = [...defaultSizes, 'XL']
```

[Rule documentation](https://eslint.style/rules/rest-spread-spacing)

### `@stylistic/semi`

Do not end statements with a semicolon.

**Error**

**Options**

```json
[
  "never"
]
```

**Wrong**

```ts
const name = 'Mug';
const price = 12;
```

**Right**

```ts
const name = 'Mug'
const price = 12
```

[Rule documentation](https://eslint.style/rules/semi)

### `@stylistic/semi-spacing`

Put a space after a semicolon and none before it, such as in a `for` loop.

**Error**

**Wrong**

```ts
for (let page = 1 ;page <= 3;page++) {
  load(page)
}
```

**Right**

```ts
for (let page = 1; page <= 3; page++) {
  load(page)
}
```

[Rule documentation](https://eslint.style/rules/semi-spacing)

### `@stylistic/space-before-blocks`

Put a space before the opening `{` of a block.

**Error**

**Wrong**

```ts
if (isPaid){
  ship(order)
}
```

**Right**

```ts
if (isPaid) {
  ship(order)
}
```

[Rule documentation](https://eslint.style/rules/space-before-blocks)

### `@stylistic/space-before-function-paren`

Put no space between the name of a function and its parentheses. Put one after `function` without a name, and after `async` in an arrow function.

**Error**

**Options**

```json
[
  {
    "anonymous": "always",
    "asyncArrow": "always",
    "named": "never"
  }
]
```

**Wrong**

```ts
function getTotal (price: number) {
  return price + shipping
}

const loadCart = async() => fetch('/cart')
```

**Right**

```ts
function getTotal(price: number) {
  return price + shipping
}

const loadCart = async () => fetch('/cart')
```

[Rule documentation](https://eslint.style/rules/space-before-function-paren)

### `@stylistic/space-in-parens`

Do not put spaces inside parentheses.

**Error**

**Wrong**

```ts
ship( order )
```

**Right**

```ts
ship(order)
```

[Rule documentation](https://eslint.style/rules/space-in-parens)

### `@stylistic/space-infix-ops`

Put a space on both sides of operators such as `+`, `=` and `===`.

**Error**

**Wrong**

```ts
const total = price+shipping
```

**Right**

```ts
const total = price + shipping
```

[Rule documentation](https://eslint.style/rules/space-infix-ops)

### `@stylistic/space-unary-ops`

Do not put a space between a value and `!`, `-`, `++` or `--`. Put one after word operators such as `typeof`.

**Error**

**Wrong**

```ts
const isOpen = ! isPaid
const kind = typeof(order)
```

**Right**

```ts
const isOpen = !isPaid
const kind = typeof order
```

[Rule documentation](https://eslint.style/rules/space-unary-ops)

### `@stylistic/spaced-comment`

Put a space after `//` and `/*`, and before `*/`.

**Error**

**Options**

```json
[
  "always",
  {
    "block": {
      "balanced": true,
      "exceptions": [
        "*"
      ],
      "markers": [
        "!"
      ]
    },
    "line": {
      "exceptions": [
        "/",
        "#"
      ],
      "markers": [
        "/"
      ]
    }
  }
]
```

**Wrong**

```ts
//Prices include tax
/*Set by the shop*/
const price = 12
```

**Right**

```ts
// Prices include tax
/* Set by the shop */
const price = 12
```

[Rule documentation](https://eslint.style/rules/spaced-comment)

### `@stylistic/template-curly-spacing`

Do not put spaces inside `${}` in a template string.

**Error**

**Wrong**

```ts
const title = `Buy ${ name }`
```

**Right**

```ts
const title = `Buy ${name}`
```

[Rule documentation](https://eslint.style/rules/template-curly-spacing)

### `@stylistic/template-tag-spacing`

Do not put a space between a template tag and its backtick.

**Error**

**Wrong**

```ts
const title = html `<h1>Mugs</h1>`
```

**Right**

```ts
const title = html`<h1>Mugs</h1>`
```

[Rule documentation](https://eslint.style/rules/template-tag-spacing)

### `@stylistic/type-annotation-spacing`

Put a space after the colon of a type and none before it.

**Error**

**Wrong**

```ts
const price:number = 12

type GetPrice = (name : string) => number
```

**Right**

```ts
const price: number = 12

type GetPrice = (name: string) => number
```

[Rule documentation](https://eslint.style/rules/type-annotation-spacing)

### `@stylistic/type-generic-spacing`

Do not put spaces before or inside the angle brackets of a generic type.

**Error**

**Wrong**

```ts
const prices: Map < string, number > = new Map()
```

**Right**

```ts
const prices: Map<string, number> = new Map()
```

[Rule documentation](https://eslint.style/rules/type-generic-spacing)

### `@stylistic/type-named-tuple-spacing`

In a tuple type with names, put a space after each colon and none before it.

**Error**

**Wrong**

```ts
type Size = [width:number, height :number]
```

**Right**

```ts
type Size = [width: number, height: number]
```

[Rule documentation](https://eslint.style/rules/type-named-tuple-spacing)

### `@stylistic/wrap-iife`

Put parentheses around a function that is called right where it is written.

**Error**

**Options**

```json
[
  "any",
  {
    "functionPrototypeMethods": true
  }
]
```

**Wrong**

```ts
const total = function () {
  return price + shipping
}()
```

**Right**

```ts
const total = (function () {
  return price + shipping
})()
```

[Rule documentation](https://eslint.style/rules/wrap-iife)

### `@stylistic/yield-star-spacing`

Put the `*` right after `yield` and a space after it.

**Error**

**Options**

```json
[
  {
    "after": true,
    "before": false
  }
]
```

**Wrong**

```ts
function* allPages() {
  yield *firstPages()
}
```

**Right**

```ts
function* allPages() {
  yield* firstPages()
}
```

[Rule documentation](https://eslint.style/rules/yield-star-spacing)
