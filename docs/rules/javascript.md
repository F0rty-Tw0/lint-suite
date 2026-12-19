# JavaScript

<!-- Generated file. Edit the examples in shared/rule-docs/src/examples, then run: node --conditions=development shared/rule-docs/src/build-rule-docs.ts -->

This preset checks JavaScript files: `.js`, `.jsx`, `.cjs` and `.mjs`.

- [Rules added by lint-suite](#rules-added-by-lint-suite)
- [From @eslint/js `recommended`](#from-eslintjs-recommended)

## Rules added by lint-suite

### `no-array-constructor`

Create arrays with `[]` instead of `Array()` or `new Array()`.

**Error**

**Wrong**

```js
export const sizes = new Array('small', 'medium', 'large');
```

**Right**

```js
export const sizes = ['small', 'medium', 'large'];
```

`new Array(5)`, with one argument that sets the length, is allowed.

[Rule documentation](https://eslint.org/docs/latest/rules/no-array-constructor)

### `no-empty-function`

Give every function a body. If it does nothing on purpose, say why in a comment inside it.

**Error**

**Wrong**

```js
export const silentLogger = {
  log() {}
};
```

**Right**

```js
export const silentLogger = {
  log() {
    // Tests run without log output.
  }
};
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-empty-function)

### `no-unused-expressions`

Do not write a statement that only computes a value. Use `if` when the second part should run only sometimes.

**Error**

**Wrong**

```js
export function saveDraft(draft, storage) {
  draft.isChanged && storage.save(draft);
}
```

**Right**

```js
export function saveDraft(draft, storage) {
  if (draft.isChanged) storage.save(draft);
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-unused-expressions)

### `no-var`

**Error**

[Full entry on the Base page](base.md#no-var)

### `prefer-const`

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

[Full entry on the Base page](base.md#prefer-const)

### `prefer-rest-params`

Collect the arguments of a function with a rest parameter such as `...prices` instead of reading `arguments`.

**Error**

**Wrong**

```js
export function cheapest() {
  return Math.min(...arguments);
}
```

**Right**

```js
export function cheapest(...prices) {
  return Math.min(...prices);
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/prefer-rest-params)

### `prefer-spread`

Pass the items of an array as arguments with `...` instead of `.apply()`.

**Error**

**Wrong**

```js
export function highest(prices) {
  return Math.max.apply(Math, prices);
}
```

**Right**

```js
export function highest(prices) {
  return Math.max(...prices);
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/prefer-spread)

## From @eslint/js `recommended`

### `constructor-super`

Call `super()` in the constructor of a class that extends another class.

**Error**

**Wrong**

```js
export class PaymentError extends Error {
  constructor(orderId) {
    console.error('Payment failed', orderId);
  }
}
```

**Right**

```js
export class PaymentError extends Error {
  constructor(orderId) {
    super('Payment failed');
    console.error('Payment failed', orderId);
  }
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/constructor-super)

### `for-direction`

Move the counter of a `for` loop towards its end condition. Otherwise the loop runs forever or not at all.

**Error**

**Wrong**

```js
export function printPages(pages) {
  for (let index = 0; index < pages.length; index--) {
    console.log(pages[index]);
  }
}
```

**Right**

```js
export function printPages(pages) {
  for (let index = 0; index < pages.length; index++) {
    console.log(pages[index]);
  }
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/for-direction)

### `getter-return`

Return a value from every getter.

**Error**

**Wrong**

```js
export const cart = {
  prices: [5, 10],
  get count() {
    this.prices.length;
  }
};
```

**Right**

```js
export const cart = {
  prices: [5, 10],
  get count() {
    return this.prices.length;
  }
};
```

[Rule documentation](https://eslint.org/docs/latest/rules/getter-return)

### `no-async-promise-executor`

Do not pass an `async` function to `new Promise()`, because its errors never reject the promise. Use an `async` function on its own.

**Error**

**Wrong**

```js
export function loadOrders() {
  return new Promise(async (resolve) => {
    const response = await fetch('/orders');

    resolve(await response.json());
  });
}
```

**Right**

```js
export async function loadOrders() {
  const response = await fetch('/orders');

  return response.json();
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-async-promise-executor)

### `no-case-declarations`

Put braces around a `case` that declares a variable, function or class. Without them every other `case` can see the name.

**Error**

**Wrong**

```js
export function shippingCost(method, weight) {
  switch (method) {
    case 'express':
      const surcharge = 10;
      return weight * 2 + surcharge;
    default:
      return weight;
  }
}
```

**Right**

```js
export function shippingCost(method, weight) {
  switch (method) {
    case 'express': {
      const surcharge = 10;
      return weight * 2 + surcharge;
    }
    default:
      return weight;
  }
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-case-declarations)

### `no-class-assign`

Do not assign a new value to the name of a class. Use another variable.

**Error**

**Wrong**

```js
class Cart {}

Cart = new Cart();

export { Cart };
```

**Right**

```js
class Cart {}

const cart = new Cart();

export { cart };
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-class-assign)

### `no-compare-neg-zero`

Do not compare with `-0`, because `=== -0` is also true for `0`. Use `0`, or `Object.is()` if only `-0` should match.

**Error**

**Wrong**

```js
export function isNegativeZero(value) {
  return value === -0;
}
```

**Right**

```js
export function isNegativeZero(value) {
  return Object.is(value, -0);
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-compare-neg-zero)

### `no-cond-assign`

Compare with `===` in a condition. A single `=` assigns the value.

**Error**

**Wrong**

```js
export function hasStatus(order, status) {
  if (order.status = status) return true;

  return false;
}
```

**Right**

```js
export function hasStatus(order, status) {
  if (order.status === status) return true;

  return false;
}
```

An assignment on purpose is allowed with an extra pair of parentheses, such as `while ((match = pattern.exec(text)))`.

[Rule documentation](https://eslint.org/docs/latest/rules/no-cond-assign)

### `no-const-assign`

Do not assign a new value to a `const` variable. Declare it with `let` if it has to change.

**Error**

**Wrong**

```js
export function countItems(orders) {
  const count = 0;

  for (const order of orders) count += order.items.length;

  return count;
}
```

**Right**

```js
export function countItems(orders) {
  let count = 0;

  for (const order of orders) count += order.items.length;

  return count;
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-const-assign)

### `no-constant-binary-expression`

Do not write a comparison, `??`, `&&` or `||` that always gives the same result. Often a pair of parentheses is missing.

**Error**

**Wrong**

```js
export function greeting(name) {
  return 'Hello ' + name ?? 'guest';
}
```

**Right**

```js
export function greeting(name) {
  return 'Hello ' + (name ?? 'guest');
}
```

`+` runs before `??`, so the text in Wrong is never empty and `guest` is never used.

[Rule documentation](https://eslint.org/docs/latest/rules/no-constant-binary-expression)

### `no-constant-condition`

Do not use a condition that is always true or always false. Test a value that can change.

**Error**

**Wrong**

```js
export function priceOf(order) {
  if (order.isMember || true) return order.price * 0.9;

  return order.price;
}
```

**Right**

```js
export function priceOf(order) {
  if (order.isMember) return order.price * 0.9;

  return order.price;
}
```

`while (true)` is allowed.

[Rule documentation](https://eslint.org/docs/latest/rules/no-constant-condition)

### `no-control-regex`

Do not write control characters as codes from `\x00` to `\x1F` in a regular expression. Use an escape such as `\t` or `\n`.

**Error**

**Wrong**

```js
export const columnsOf = (line) => line.split(/\x09/);
```

**Right**

```js
export const columnsOf = (line) => line.split(/\t/);
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-control-regex)

### `no-debugger`

**Error**

[Full entry on the Base page](base.md#no-debugger)

### `no-delete-var`

Use `delete` only on object properties. To clear a variable, assign a new value to it.

**Error**

**Wrong**

`x.cjs`

```cjs
let session = { user: 'Ada' };

exports.currentUser = () => session?.user;

exports.logOut = () => {
  delete session;
};
```

**Right**

`x.cjs`

```cjs
let session = { user: 'Ada' };

exports.currentUser = () => session?.user;

exports.logOut = () => {
  session = null;
};
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-delete-var)

### `no-dupe-args`

Give each parameter of a function its own name. With two equal names only the last value can be read.

**Error**

**Wrong**

```js
export function area(width, width) {
  return width * width;
}
```

**Right**

```js
export function area(width, height) {
  return width * height;
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-dupe-args)

### `no-dupe-class-members`

Use each member name only once in a class. The last one silently replaces the others.

**Error**

**Wrong**

```js
export class Cart {
  items = [];

  add(item) {
    this.items.push(item);
  }

  add(item, count) {
    this.items.push({ item, count });
  }
}
```

**Right**

```js
export class Cart {
  items = [];

  add(item) {
    this.items.push(item);
  }

  addMany(item, count) {
    this.items.push({ item, count });
  }
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-dupe-class-members)

### `no-dupe-else-if`

Test something new in each `else if`. A branch with a condition that was already tested never runs.

**Error**

**Wrong**

```js
export function sizeOf(weight) {
  if (weight > 10) {
    return 'large';
  } else if (weight > 10) {
    return 'medium';
  }

  return 'small';
}
```

**Right**

```js
export function sizeOf(weight) {
  if (weight > 10) {
    return 'large';
  } else if (weight > 5) {
    return 'medium';
  }

  return 'small';
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-dupe-else-if)

### `no-dupe-keys`

Use each key only once in an object. The last value silently replaces the others.

**Error**

**Wrong**

```js
export const product = {
  name: 'Desk lamp',
  price: 40,
  name: 'Lamp'
};
```

**Right**

```js
export const product = {
  name: 'Desk lamp',
  price: 40
};
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-dupe-keys)

### `no-duplicate-case`

Use each value in only one `case` of a `switch`. The second one never runs.

**Error**

**Wrong**

```js
export function labelOf(status) {
  switch (status) {
    case 'open':
      return 'Open';
    case 'open':
      return 'Closed';
    default:
      return 'Unknown';
  }
}
```

**Right**

```js
export function labelOf(status) {
  switch (status) {
    case 'open':
      return 'Open';
    case 'closed':
      return 'Closed';
    default:
      return 'Unknown';
  }
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-duplicate-case)

### `no-empty`

Do not leave a block empty. Fill it, remove it, or say in a comment why nothing happens.

**Error**

**Wrong**

```js
export function readSettings(text) {
  try {
    return JSON.parse(text);
  } catch {}

  return {};
}
```

**Right**

```js
export function readSettings(text) {
  try {
    return JSON.parse(text);
  } catch {
    // Broken settings are replaced by the defaults.
  }

  return {};
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-empty)

### `no-empty-character-class`

Put characters between the `[` and `]` of a regular expression. An empty `[]` never matches.

**Error**

**Wrong**

```js
export const orderNumber = /^order-[]+$/;
```

**Right**

```js
export const orderNumber = /^order-[0-9]+$/;
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-empty-character-class)

### `no-empty-pattern`

Do not destructure with an empty `{}` or `[]`, because it creates no variable. Write `= {}` for a default value.

**Error**

**Wrong**

```js
export function openDialog({ options: {} }) {
  console.log('Dialog opened');
}
```

**Right**

```js
export function openDialog({ options = {} }) {
  console.log('Dialog opened', options);
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-empty-pattern)

### `no-empty-static-block`

Remove a `static` block that contains nothing, or fill it.

**Error**

**Wrong**

```js
export class Currency {
  static codes = ['EUR', 'USD'];

  static {}
}
```

**Right**

```js
export class Currency {
  static codes = ['EUR', 'USD'];
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-empty-static-block)

### `no-ex-assign`

Do not assign a new value to the error of a `catch`, because the original error is lost. Use another variable.

**Error**

**Wrong**

```js
export function parseOrder(text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    error = 'The order is not valid JSON';
    console.error(error);
  }
}
```

**Right**

```js
export function parseOrder(text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    const message = 'The order is not valid JSON';
    console.error(message, error);
  }
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-ex-assign)

### `no-extra-boolean-cast`

Remove `!!` and `Boolean()` where JavaScript already converts the value to true or false, such as in an `if`.

**Error**

**Wrong**

```js
export function nameOf(user) {
  if (!!user.nickname) return user.nickname;

  return user.name;
}
```

**Right**

```js
export function nameOf(user) {
  if (user.nickname) return user.nickname;

  return user.name;
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-extra-boolean-cast)

### `no-fallthrough`

End each `case` that has code with `break`, `return` or `throw`. Otherwise the next `case` runs too.

**Error**

**Wrong**

```js
export function notify(status) {
  switch (status) {
    case 'paid':
      console.log('Send the receipt');
    case 'failed':
      console.log('Ask for another card');
  }
}
```

**Right**

```js
export function notify(status) {
  switch (status) {
    case 'paid':
      console.log('Send the receipt');
      break;
    case 'failed':
      console.log('Ask for another card');
  }
}
```

If the next `case` should run too, write the comment `// falls through` at the end of the first one.

[Rule documentation](https://eslint.org/docs/latest/rules/no-fallthrough)

### `no-func-assign`

Do not assign a new value to the name of a function. Use another variable.

**Error**

**Wrong**

```js
function total(prices) {
  total = prices.reduce((sum, price) => sum + price, 0);

  return total;
}

export { total };
```

**Right**

```js
function total(prices) {
  const result = prices.reduce((sum, price) => sum + price, 0);

  return result;
}

export { total };
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-func-assign)

### `no-global-assign`

Do not assign a value to a built-in name such as `history` or `Object`. Declare your own variable.

**Error**

**Wrong**

```js
export function lastOrder(orders) {
  history = orders.filter((order) => order.isPaid);

  return history.at(-1);
}
```

**Right**

```js
export function lastOrder(orders) {
  const paidOrders = orders.filter((order) => order.isPaid);

  return paidOrders.at(-1);
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-global-assign)

### `no-import-assign`

Do not assign a value to an imported name, because imports are read-only. Use your own variable, or a function of that module.

**Error**

**Wrong**

```js
import { theme } from './theme.js';

export function useDarkTheme() {
  theme = 'dark';
}
```

**Right**

```js
import { setTheme } from './theme.js';

export function useDarkTheme() {
  setTheme('dark');
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-import-assign)

### `no-invalid-regexp`

Pass a valid pattern and valid flags to `RegExp`. An invalid one throws an error when the code runs.

**Error**

**Wrong**

```js
export const postalCode = new RegExp('^[0-9{5}$');
```

**Right**

```js
export const postalCode = new RegExp('^[0-9]{5}$');
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-invalid-regexp)

### `no-irregular-whitespace`

Use only normal spaces, tabs and line breaks in code and comments. Other space characters often come from copied text.

**Error**

**Wrong**

```js
export const total = 40;
```

**Right**

```js
export const total = 40;
```

Both lines look the same. Wrong has a non-breaking space (`U+00A0`) after `=`. Delete it and type a normal space.

[Rule documentation](https://eslint.org/docs/latest/rules/no-irregular-whitespace)

### `no-loss-of-precision`

Do not write a number with more digits than JavaScript can store. Use a `BigInt` or text.

**Error**

**Wrong**

```js
export const orderId = 9007199254740993;
```

**Right**

```js
export const orderId = 9007199254740993n;
```

JavaScript reads the number in Wrong as `9007199254740992`.

[Rule documentation](https://eslint.org/docs/latest/rules/no-loss-of-precision)

### `no-misleading-character-class`

Add the `u` flag when a `[...]` in a regular expression contains an emoji. Without it the emoji is split into two halves. Move characters made of several parts, such as a flag, out of the `[...]`.

**Error**

**Wrong**

```js
export const isVote = (text) => /^[👍👎]$/.test(text);
```

**Right**

```js
export const isVote = (text) => /^[👍👎]$/u.test(text);
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-misleading-character-class)

### `no-new-native-nonconstructor`

Call `Symbol()` and `BigInt()` without `new`. With `new` they throw an error.

**Error**

**Wrong**

```js
export const cartKey = new Symbol('cart');
```

**Right**

```js
export const cartKey = Symbol('cart');
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-new-native-nonconstructor)

### `no-nonoctal-decimal-escape`

Do not write `\8` or `\9` in a string. Remove the backslash, or write `\\` if the text needs one.

**Error**

**Wrong**

`x.cjs`

```cjs
exports.folder = 'reports\9';
```

**Right**

`x.cjs`

```cjs
exports.folder = 'reports\\9';
```

ESLint usually stops at this code with a parsing error, so you do not see the name of this rule. The message is `Parsing error: Escape sequence '\9' is not allowed.`

[Rule documentation](https://eslint.org/docs/latest/rules/no-nonoctal-decimal-escape)

### `no-obj-calls`

Do not call a built-in object such as `Math`, `JSON` or `Intl` as a function. Call one of their methods.

**Error**

**Wrong**

```js
export const readOrder = (text) => JSON(text);
```

**Right**

```js
export const readOrder = (text) => JSON.parse(text);
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-obj-calls)

### `no-octal`

Do not start a number with `0`, because JavaScript then reads it in base 8. Write `0o` if you want base 8.

**Error**

**Wrong**

`x.cjs`

```cjs
exports.fileMode = 0644;
```

**Right**

`x.cjs`

```cjs
exports.fileMode = 0o644;
```

ESLint usually stops at this code with a parsing error, so you do not see the name of this rule. The message is `Parsing error: Octal literals are not allowed. Use the syntax '0o644'.`

[Rule documentation](https://eslint.org/docs/latest/rules/no-octal)

### `no-prototype-builtins`

Use `Object.hasOwn()` instead of calling `hasOwnProperty` on the object. The object can have its own `hasOwnProperty`, or none.

**Error**

**Wrong**

```js
export function hasPrice(prices, product) {
  return prices.hasOwnProperty(product);
}
```

**Right**

```js
export function hasPrice(prices, product) {
  return Object.hasOwn(prices, product);
}
```

The rule also reports `isPrototypeOf` and `propertyIsEnumerable`. Call those as `Object.prototype.isPrototypeOf.call(parent, child)`.

[Rule documentation](https://eslint.org/docs/latest/rules/no-prototype-builtins)

### `no-redeclare`

Declare each name only once. Rename or remove the second declaration.

**Error**

**Wrong**

```js
export function formatDate(date) {
  return date.toLocaleDateString();
}

function formatDate(date) {
  return date.toISOString();
}
```

**Right**

```js
export function formatDate(date) {
  return date.toLocaleDateString();
}

export function formatIsoDate(date) {
  return date.toISOString();
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-redeclare)

### `no-regex-spaces`

Write several spaces in a regular expression as one space and a count, such as ` {3}`. Spaces in a row are hard to count.

**Error**

**Wrong**

```js
export const totalLine = /^Total   [0-9]+$/;
```

**Right**

```js
export const totalLine = /^Total {3}[0-9]+$/;
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-regex-spaces)

### `no-self-assign`

Do not assign a variable or property to itself, because nothing changes. Often `this.` or another object is missing.

**Error**

**Wrong**

```js
export class Customer {
  constructor(name) {
    name = name;
  }
}
```

**Right**

```js
export class Customer {
  constructor(name) {
    this.name = name;
  }
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-self-assign)

### `no-setter-return`

Do not return a value from a setter, because nobody can read it. Only store the value.

**Error**

**Wrong**

```js
export const cart = {
  items: [],
  set firstItem(item) {
    return (this.items[0] = item);
  }
};
```

**Right**

```js
export const cart = {
  items: [],
  set firstItem(item) {
    this.items[0] = item;
  }
};
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-setter-return)

### `no-shadow-restricted-names`

Do not give your own variable a built-in name such as `undefined`, `NaN`, `Infinity` or `globalThis`.

**Error**

**Wrong**

```js
export function clamp(value, Infinity) {
  return Math.min(value, Infinity);
}
```

**Right**

```js
export function clamp(value, maximum) {
  return Math.min(value, maximum);
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-shadow-restricted-names)

### `no-sparse-arrays`

Do not leave an empty place between two commas in an array. Remove the extra comma, or write `undefined`.

**Error**

**Wrong**

```js
export const colors = ['red', , 'blue'];
```

**Right**

```js
export const colors = ['red', 'blue'];
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-sparse-arrays)

### `no-this-before-super`

Call `super()` before you use `this` in a constructor. Before that call `this` does not exist.

**Error**

**Wrong**

```js
export class PaymentError extends Error {
  constructor(orderId) {
    this.orderId = orderId;
    super('Payment failed');
  }
}
```

**Right**

```js
export class PaymentError extends Error {
  constructor(orderId) {
    super('Payment failed');
    this.orderId = orderId;
  }
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-this-before-super)

### `no-unassigned-vars`

Give a variable a value before you read it. Without one it is always `undefined`.

**Error**

**Wrong**

```js
export function finalPrice(price) {
  let discount;

  return price - discount;
}
```

**Right**

```js
export function finalPrice(price) {
  const discount = 5;

  return price - discount;
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-unassigned-vars)

### `no-undef`

Declare or import every name you use. A report here is often a typo.

**Error**

**Wrong**

```js
export function totalOf(price, quantity) {
  return price * quantiy;
}
```

**Right**

```js
export function totalOf(price, quantity) {
  return price * quantity;
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-undef)

### `no-unexpected-multiline`

End the line with a semicolon when the next one starts with `(`, `[` or a backtick. Otherwise JavaScript reads both lines as one expression.

**Error**

**Wrong**

```js
export function greet(first, second) {
  const greeting = 'Hello'
  [first, second].forEach((name) => console.log(greeting, name));
}
```

**Right**

```js
export function greet(first, second) {
  const greeting = 'Hello';
  [first, second].forEach((name) => console.log(greeting, name));
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-unexpected-multiline)

### `no-unreachable`

Remove code after `return`, `throw`, `break` or `continue`, or move it before that line. It never runs.

**Error**

**Wrong**

```js
export function closeOrder(order) {
  return { ...order, isOpen: false };
  console.log('Order closed');
}
```

**Right**

```js
export function closeOrder(order) {
  console.log('Order closed');
  return { ...order, isOpen: false };
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-unreachable)

### `no-unsafe-finally`

Do not use `return`, `throw`, `break` or `continue` in a `finally` block. It replaces the result or the error of the `try` block.

**Error**

**Wrong**

```js
export function readOrder(text) {
  try {
    return JSON.parse(text);
  } finally {
    return null;
  }
}
```

**Right**

```js
export function readOrder(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-unsafe-finally)

### `no-unsafe-negation`

Put parentheses around the whole test when you negate `in` or `instanceof`. Without them `!` changes only the left value.

**Error**

**Wrong**

```js
export function isMissing(product, prices) {
  return !product in prices;
}
```

**Right**

```js
export function isMissing(product, prices) {
  return !(product in prices);
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-unsafe-negation)

### `no-unsafe-optional-chaining`

Do not use the result of `?.` where `undefined` throws an error, such as in destructuring. Add a default with `??`.

**Error**

**Wrong**

```js
export function cityOf(user) {
  const { city } = user?.address;

  return city;
}
```

**Right**

```js
export function cityOf(user) {
  const { city } = user?.address ?? {};

  return city;
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-unsafe-optional-chaining)

### `no-unused-labels`

Remove a label that no `break` or `continue` uses.

**Error**

**Wrong**

```js
export function printOrders(orders) {
  orderLoop: for (const order of orders) {
    console.log(order.id);
  }
}
```

**Right**

```js
export function printOrders(orders) {
  for (const order of orders) {
    console.log(order.id);
  }
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-unused-labels)

### `no-unused-private-class-members`

Remove a private `#` member that the class never reads, or use it.

**Error**

**Wrong**

```js
export class Cart {
  #currency = 'EUR';

  format(price) {
    return `${price} EUR`;
  }
}
```

**Right**

```js
export class Cart {
  #currency = 'EUR';

  format(price) {
    return `${price} ${this.#currency}`;
  }
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-unused-private-class-members)

### `no-unused-vars`

Remove variables, functions, imports, parameters and caught errors that you never use.

**Error**

**Wrong**

```js
export function totalOf(price, quantity) {
  const tax = price * 0.2;

  return price * quantity;
}
```

**Right**

```js
export function totalOf(price, quantity) {
  return price * quantity;
}
```

An unused parameter is allowed when a later parameter is used.

[Rule documentation](https://eslint.org/docs/latest/rules/no-unused-vars)

### `no-useless-assignment`

**Error**

[Full entry on the Base page](base.md#no-useless-assignment)

### `no-useless-backreference`

Use a backreference such as `\1` only after the group it repeats. Before the group it matches empty text.

**Error**

**Wrong**

```js
export const quotedText = /^\1.*(['"])$/;
```

**Right**

```js
export const quotedText = /^(['"]).*\1$/;
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-useless-backreference)

### `no-useless-catch`

Remove a `catch` that only throws the same error again. Keep it only if it does something with the error.

**Error**

**Wrong**

```js
export async function loadOrders() {
  try {
    return await fetch('/orders');
  } catch (error) {
    throw error;
  }
}
```

**Right**

```js
export async function loadOrders() {
  return await fetch('/orders');
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-useless-catch)

### `no-useless-escape`

Remove a backslash in front of a character that does not need one.

**Error**

**Wrong**

```js
export const userName = /^[\w\.]+$/;
```

**Right**

```js
export const userName = /^[\w.]+$/;
```

In a string for `new RegExp()` the backslash itself has to be escaped: write `'\\d'`, not `'\d'`.

[Rule documentation](https://eslint.org/docs/latest/rules/no-useless-escape)

### `no-with`

Do not use `with`, because it hides where a name comes from. Name the object, or destructure it.

**Error**

**Wrong**

`x.cjs`

```cjs
exports.areaOf = (box) => {
  with (box) {
    return width * height;
  }
};
```

**Right**

`x.cjs`

```cjs
exports.areaOf = (box) => {
  const { width, height } = box;

  return width * height;
};
```

[Rule documentation](https://eslint.org/docs/latest/rules/no-with)

### `preserve-caught-error`

Pass the caught error as `cause` when you throw a new one. Otherwise the original message and stack are lost.

**Error**

**Wrong**

```js
export function parseOrder(text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error('The order is not valid JSON');
  }
}
```

**Right**

```js
export function parseOrder(text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error('The order is not valid JSON', { cause: error });
  }
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/preserve-caught-error)

### `require-yield`

Use `yield` in every generator function. If there is nothing to yield, remove the `*`.

**Error**

**Wrong**

```js
export function* pageNumbers(count) {
  for (let page = 1; page <= count; page++) {
    console.log(page);
  }
}
```

**Right**

```js
export function* pageNumbers(count) {
  for (let page = 1; page <= count; page++) {
    yield page;
  }
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/require-yield)

### `use-isnan`

Check for `NaN` with `Number.isNaN()`. A comparison such as `=== NaN` is always false.

**Error**

**Wrong**

```js
export function isMissingPrice(price) {
  return price === NaN;
}
```

**Right**

```js
export function isMissingPrice(price) {
  return Number.isNaN(price);
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/use-isnan)

### `valid-typeof`

Compare `typeof` only with a type name that exists, such as `string`, `number` or `undefined`.

**Error**

**Wrong**

```js
export function isText(value) {
  return typeof value === 'strnig';
}
```

**Right**

```js
export function isText(value) {
  return typeof value === 'string';
}
```

[Rule documentation](https://eslint.org/docs/latest/rules/valid-typeof)
