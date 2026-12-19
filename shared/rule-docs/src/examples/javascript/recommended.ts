import type { RuleExample } from '../../common/rule-docs.type.ts';

export const JAVASCRIPT_RECOMMENDED_EXAMPLES: RuleExample[] = [
  {
    rule: 'constructor-super',
    summary:
      'Call `super()` in the constructor of a class that extends another class.',
    wrong: `export class PaymentError extends Error {
  constructor(orderId) {
    console.error('Payment failed', orderId);
  }
}
`,
    right: `export class PaymentError extends Error {
  constructor(orderId) {
    super('Payment failed');
    console.error('Payment failed', orderId);
  }
}
`
  },
  {
    rule: 'for-direction',
    summary:
      'Move the counter of a `for` loop towards its end condition. Otherwise the loop runs forever or not at all.',
    wrong: `export function printPages(pages) {
  for (let index = 0; index < pages.length; index--) {
    console.log(pages[index]);
  }
}
`,
    right: `export function printPages(pages) {
  for (let index = 0; index < pages.length; index++) {
    console.log(pages[index]);
  }
}
`
  },
  {
    rule: 'getter-return',
    summary: 'Return a value from every getter.',
    wrong: `export const cart = {
  prices: [5, 10],
  get count() {
    this.prices.length;
  }
};
`,
    right: `export const cart = {
  prices: [5, 10],
  get count() {
    return this.prices.length;
  }
};
`
  },
  {
    rule: 'no-async-promise-executor',
    summary:
      'Do not pass an `async` function to `new Promise()`, because its errors never reject the promise. Use an `async` function on its own.',
    wrong: `export function loadOrders() {
  return new Promise(async (resolve) => {
    const response = await fetch('/orders');

    resolve(await response.json());
  });
}
`,
    right: `export async function loadOrders() {
  const response = await fetch('/orders');

  return response.json();
}
`
  },
  {
    rule: 'no-case-declarations',
    summary:
      'Put braces around a `case` that declares a variable, function or class. Without them every other `case` can see the name.',
    wrong: `export function shippingCost(method, weight) {
  switch (method) {
    case 'express':
      const surcharge = 10;
      return weight * 2 + surcharge;
    default:
      return weight;
  }
}
`,
    right: `export function shippingCost(method, weight) {
  switch (method) {
    case 'express': {
      const surcharge = 10;
      return weight * 2 + surcharge;
    }
    default:
      return weight;
  }
}
`
  },
  {
    rule: 'no-class-assign',
    summary:
      'Do not assign a new value to the name of a class. Use another variable.',
    wrong: `class Cart {}

Cart = new Cart();

export { Cart };
`,
    right: `class Cart {}

const cart = new Cart();

export { cart };
`
  },
  {
    rule: 'no-compare-neg-zero',
    summary:
      'Do not compare with `-0`, because `=== -0` is also true for `0`. Use `0`, or `Object.is()` if only `-0` should match.',
    wrong: `export function isNegativeZero(value) {
  return value === -0;
}
`,
    right: `export function isNegativeZero(value) {
  return Object.is(value, -0);
}
`
  },
  {
    rule: 'no-cond-assign',
    summary:
      'Compare with `===` in a condition. A single `=` assigns the value.',
    wrong: `export function hasStatus(order, status) {
  if (order.status = status) return true;

  return false;
}
`,
    right: `export function hasStatus(order, status) {
  if (order.status === status) return true;

  return false;
}
`,
    note: 'An assignment on purpose is allowed with an extra pair of parentheses, such as `while ((match = pattern.exec(text)))`.'
  },
  {
    rule: 'no-const-assign',
    summary:
      'Do not assign a new value to a `const` variable. Declare it with `let` if it has to change.',
    wrong: `export function countItems(orders) {
  const count = 0;

  for (const order of orders) count += order.items.length;

  return count;
}
`,
    right: `export function countItems(orders) {
  let count = 0;

  for (const order of orders) count += order.items.length;

  return count;
}
`
  },
  {
    rule: 'no-constant-binary-expression',
    summary:
      'Do not write a comparison, `??`, `&&` or `||` that always gives the same result. Often a pair of parentheses is missing.',
    wrong: `export function greeting(name) {
  return 'Hello ' + name ?? 'guest';
}
`,
    right: `export function greeting(name) {
  return 'Hello ' + (name ?? 'guest');
}
`,
    note: '`+` runs before `??`, so the text in Wrong is never empty and `guest` is never used.'
  },
  {
    rule: 'no-constant-condition',
    summary:
      'Do not use a condition that is always true or always false. Test a value that can change.',
    wrong: `export function priceOf(order) {
  if (order.isMember || true) return order.price * 0.9;

  return order.price;
}
`,
    right: `export function priceOf(order) {
  if (order.isMember) return order.price * 0.9;

  return order.price;
}
`,
    note: '`while (true)` is allowed.'
  },
  {
    rule: 'no-control-regex',
    summary:
      'Do not write control characters as codes from `\\x00` to `\\x1F` in a regular expression. Use an escape such as `\\t` or `\\n`.',
    wrong: `export const columnsOf = (line) => line.split(/\\x09/);
`,
    right: `export const columnsOf = (line) => line.split(/\\t/);
`
  },
  {
    rule: 'no-delete-var',
    summary:
      'Use `delete` only on object properties. To clear a variable, assign a new value to it.',
    wrong: {
      'x.cjs': `let session = { user: 'Ada' };

exports.currentUser = () => session?.user;

exports.logOut = () => {
  delete session;
};
`
    },
    right: {
      'x.cjs': `let session = { user: 'Ada' };

exports.currentUser = () => session?.user;

exports.logOut = () => {
  session = null;
};
`
    }
  },
  {
    rule: 'no-dupe-args',
    summary:
      'Give each parameter of a function its own name. With two equal names only the last value can be read.',
    wrong: `export function area(width, width) {
  return width * width;
}
`,
    right: `export function area(width, height) {
  return width * height;
}
`
  },
  {
    rule: 'no-dupe-class-members',
    summary:
      'Use each member name only once in a class. The last one silently replaces the others.',
    wrong: `export class Cart {
  items = [];

  add(item) {
    this.items.push(item);
  }

  add(item, count) {
    this.items.push({ item, count });
  }
}
`,
    right: `export class Cart {
  items = [];

  add(item) {
    this.items.push(item);
  }

  addMany(item, count) {
    this.items.push({ item, count });
  }
}
`
  },
  {
    rule: 'no-dupe-else-if',
    summary:
      'Test something new in each `else if`. A branch with a condition that was already tested never runs.',
    wrong: `export function sizeOf(weight) {
  if (weight > 10) {
    return 'large';
  } else if (weight > 10) {
    return 'medium';
  }

  return 'small';
}
`,
    right: `export function sizeOf(weight) {
  if (weight > 10) {
    return 'large';
  } else if (weight > 5) {
    return 'medium';
  }

  return 'small';
}
`
  },
  {
    rule: 'no-dupe-keys',
    summary:
      'Use each key only once in an object. The last value silently replaces the others.',
    wrong: `export const product = {
  name: 'Desk lamp',
  price: 40,
  name: 'Lamp'
};
`,
    right: `export const product = {
  name: 'Desk lamp',
  price: 40
};
`
  },
  {
    rule: 'no-duplicate-case',
    summary:
      'Use each value in only one `case` of a `switch`. The second one never runs.',
    wrong: `export function labelOf(status) {
  switch (status) {
    case 'open':
      return 'Open';
    case 'open':
      return 'Closed';
    default:
      return 'Unknown';
  }
}
`,
    right: `export function labelOf(status) {
  switch (status) {
    case 'open':
      return 'Open';
    case 'closed':
      return 'Closed';
    default:
      return 'Unknown';
  }
}
`
  },
  {
    rule: 'no-empty',
    summary:
      'Do not leave a block empty. Fill it, remove it, or say in a comment why nothing happens.',
    wrong: `export function readSettings(text) {
  try {
    return JSON.parse(text);
  } catch {}

  return {};
}
`,
    right: `export function readSettings(text) {
  try {
    return JSON.parse(text);
  } catch {
    // Broken settings are replaced by the defaults.
  }

  return {};
}
`
  },
  {
    rule: 'no-empty-character-class',
    summary:
      'Put characters between the `[` and `]` of a regular expression. An empty `[]` never matches.',
    wrong: `export const orderNumber = /^order-[]+$/;
`,
    right: `export const orderNumber = /^order-[0-9]+$/;
`
  },
  {
    rule: 'no-empty-pattern',
    summary:
      'Do not destructure with an empty `{}` or `[]`, because it creates no variable. Write `= {}` for a default value.',
    wrong: `export function openDialog({ options: {} }) {
  console.log('Dialog opened');
}
`,
    right: `export function openDialog({ options = {} }) {
  console.log('Dialog opened', options);
}
`
  },
  {
    rule: 'no-empty-static-block',
    summary: 'Remove a `static` block that contains nothing, or fill it.',
    wrong: `export class Currency {
  static codes = ['EUR', 'USD'];

  static {}
}
`,
    right: `export class Currency {
  static codes = ['EUR', 'USD'];
}
`
  },
  {
    rule: 'no-ex-assign',
    summary:
      'Do not assign a new value to the error of a `catch`, because the original error is lost. Use another variable.',
    wrong: `export function parseOrder(text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    error = 'The order is not valid JSON';
    console.error(error);
  }
}
`,
    right: `export function parseOrder(text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    const message = 'The order is not valid JSON';
    console.error(message, error);
  }
}
`
  },
  {
    rule: 'no-extra-boolean-cast',
    summary:
      'Remove `!!` and `Boolean()` where JavaScript already converts the value to true or false, such as in an `if`.',
    wrong: `export function nameOf(user) {
  if (!!user.nickname) return user.nickname;

  return user.name;
}
`,
    right: `export function nameOf(user) {
  if (user.nickname) return user.nickname;

  return user.name;
}
`
  },
  {
    rule: 'no-fallthrough',
    summary:
      'End each `case` that has code with `break`, `return` or `throw`. Otherwise the next `case` runs too.',
    wrong: `export function notify(status) {
  switch (status) {
    case 'paid':
      console.log('Send the receipt');
    case 'failed':
      console.log('Ask for another card');
  }
}
`,
    right: `export function notify(status) {
  switch (status) {
    case 'paid':
      console.log('Send the receipt');
      break;
    case 'failed':
      console.log('Ask for another card');
  }
}
`,
    note: 'If the next `case` should run too, write the comment `// falls through` at the end of the first one.'
  },
  {
    rule: 'no-func-assign',
    summary:
      'Do not assign a new value to the name of a function. Use another variable.',
    wrong: `function total(prices) {
  total = prices.reduce((sum, price) => sum + price, 0);

  return total;
}

export { total };
`,
    right: `function total(prices) {
  const result = prices.reduce((sum, price) => sum + price, 0);

  return result;
}

export { total };
`
  },
  {
    rule: 'no-global-assign',
    summary:
      'Do not assign a value to a built-in name such as `history` or `Object`. Declare your own variable.',
    wrong: `export function lastOrder(orders) {
  history = orders.filter((order) => order.isPaid);

  return history.at(-1);
}
`,
    right: `export function lastOrder(orders) {
  const paidOrders = orders.filter((order) => order.isPaid);

  return paidOrders.at(-1);
}
`
  },
  {
    rule: 'no-import-assign',
    summary:
      'Do not assign a value to an imported name, because imports are read-only. Use your own variable, or a function of that module.',
    wrong: `import { theme } from './theme.js';

export function useDarkTheme() {
  theme = 'dark';
}
`,
    right: `import { setTheme } from './theme.js';

export function useDarkTheme() {
  setTheme('dark');
}
`
  },
  {
    rule: 'no-invalid-regexp',
    summary:
      'Pass a valid pattern and valid flags to `RegExp`. An invalid one throws an error when the code runs.',
    wrong: `export const postalCode = new RegExp('^[0-9{5}$');
`,
    right: `export const postalCode = new RegExp('^[0-9]{5}$');
`
  },
  {
    rule: 'no-irregular-whitespace',
    summary:
      'Use only normal spaces, tabs and line breaks in code and comments. Other space characters often come from copied text.',
    wrong: `export const total =\u00A040;
`,
    right: `export const total = 40;
`,
    note: 'Both lines look the same. Wrong has a non-breaking space (`U+00A0`) after `=`. Delete it and type a normal space.'
  },
  {
    rule: 'no-loss-of-precision',
    summary:
      'Do not write a number with more digits than JavaScript can store. Use a `BigInt` or text.',
    wrong: `export const orderId = 9007199254740993;
`,
    right: `export const orderId = 9007199254740993n;
`,
    note: 'JavaScript reads the number in Wrong as `9007199254740992`.'
  },
  {
    rule: 'no-misleading-character-class',
    summary:
      'Add the `u` flag when a `[...]` in a regular expression contains an emoji. Without it the emoji is split into two halves. Move characters made of several parts, such as a flag, out of the `[...]`.',
    wrong: `export const isVote = (text) => /^[👍👎]$/.test(text);
`,
    right: `export const isVote = (text) => /^[👍👎]$/u.test(text);
`
  },
  {
    rule: 'no-new-native-nonconstructor',
    summary:
      'Call `Symbol()` and `BigInt()` without `new`. With `new` they throw an error.',
    wrong: `export const cartKey = new Symbol('cart');
`,
    right: `export const cartKey = Symbol('cart');
`
  },
  {
    rule: 'no-nonoctal-decimal-escape',
    summary:
      'Do not write `\\8` or `\\9` in a string. Remove the backslash, or write `\\\\` if the text needs one.',
    wrong: {
      'x.cjs': `exports.folder = 'reports\\9';
`
    },
    right: {
      'x.cjs': `exports.folder = 'reports\\\\9';
`
    },
    note: "ESLint usually stops at this code with a parsing error, so you do not see the name of this rule. The message is `Parsing error: Escape sequence '\\9' is not allowed.`",
    untested:
      "The parser stops first: Parsing error: Escape sequence '\\9' is not allowed."
  },
  {
    rule: 'no-obj-calls',
    summary:
      'Do not call a built-in object such as `Math`, `JSON` or `Intl` as a function. Call one of their methods.',
    wrong: `export const readOrder = (text) => JSON(text);
`,
    right: `export const readOrder = (text) => JSON.parse(text);
`
  },
  {
    rule: 'no-octal',
    summary:
      'Do not start a number with `0`, because JavaScript then reads it in base 8. Write `0o` if you want base 8.',
    wrong: {
      'x.cjs': `exports.fileMode = 0644;
`
    },
    right: {
      'x.cjs': `exports.fileMode = 0o644;
`
    },
    note: "ESLint usually stops at this code with a parsing error, so you do not see the name of this rule. The message is `Parsing error: Octal literals are not allowed. Use the syntax '0o644'.`",
    untested:
      "The parser stops first: Parsing error: Octal literals are not allowed. Use the syntax '0o644'."
  },
  {
    rule: 'no-prototype-builtins',
    summary:
      'Use `Object.hasOwn()` instead of calling `hasOwnProperty` on the object. The object can have its own `hasOwnProperty`, or none.',
    wrong: `export function hasPrice(prices, product) {
  return prices.hasOwnProperty(product);
}
`,
    right: `export function hasPrice(prices, product) {
  return Object.hasOwn(prices, product);
}
`,
    note: 'The rule also reports `isPrototypeOf` and `propertyIsEnumerable`. Call those as `Object.prototype.isPrototypeOf.call(parent, child)`.'
  },
  {
    rule: 'no-redeclare',
    summary:
      'Declare each name only once. Rename or remove the second declaration.',
    wrong: `export function formatDate(date) {
  return date.toLocaleDateString();
}

function formatDate(date) {
  return date.toISOString();
}
`,
    right: `export function formatDate(date) {
  return date.toLocaleDateString();
}

export function formatIsoDate(date) {
  return date.toISOString();
}
`
  },
  {
    rule: 'no-regex-spaces',
    summary:
      'Write several spaces in a regular expression as one space and a count, such as ` {3}`. Spaces in a row are hard to count.',
    wrong: `export const totalLine = /^Total   [0-9]+$/;
`,
    right: `export const totalLine = /^Total {3}[0-9]+$/;
`
  },
  {
    rule: 'no-self-assign',
    summary:
      'Do not assign a variable or property to itself, because nothing changes. Often `this.` or another object is missing.',
    wrong: `export class Customer {
  constructor(name) {
    name = name;
  }
}
`,
    right: `export class Customer {
  constructor(name) {
    this.name = name;
  }
}
`
  },
  {
    rule: 'no-setter-return',
    summary:
      'Do not return a value from a setter, because nobody can read it. Only store the value.',
    wrong: `export const cart = {
  items: [],
  set firstItem(item) {
    return (this.items[0] = item);
  }
};
`,
    right: `export const cart = {
  items: [],
  set firstItem(item) {
    this.items[0] = item;
  }
};
`
  },
  {
    rule: 'no-shadow-restricted-names',
    summary:
      'Do not give your own variable a built-in name such as `undefined`, `NaN`, `Infinity` or `globalThis`.',
    wrong: `export function clamp(value, Infinity) {
  return Math.min(value, Infinity);
}
`,
    right: `export function clamp(value, maximum) {
  return Math.min(value, maximum);
}
`
  },
  {
    rule: 'no-sparse-arrays',
    summary:
      'Do not leave an empty place between two commas in an array. Remove the extra comma, or write `undefined`.',
    wrong: `export const colors = ['red', , 'blue'];
`,
    right: `export const colors = ['red', 'blue'];
`
  },
  {
    rule: 'no-this-before-super',
    summary:
      'Call `super()` before you use `this` in a constructor. Before that call `this` does not exist.',
    wrong: `export class PaymentError extends Error {
  constructor(orderId) {
    this.orderId = orderId;
    super('Payment failed');
  }
}
`,
    right: `export class PaymentError extends Error {
  constructor(orderId) {
    super('Payment failed');
    this.orderId = orderId;
  }
}
`
  },
  {
    rule: 'no-unassigned-vars',
    summary:
      'Give a variable a value before you read it. Without one it is always `undefined`.',
    wrong: `export function finalPrice(price) {
  let discount;

  return price - discount;
}
`,
    right: `export function finalPrice(price) {
  const discount = 5;

  return price - discount;
}
`
  },
  {
    rule: 'no-undef',
    summary:
      'Declare or import every name you use. A report here is often a typo.',
    wrong: `export function totalOf(price, quantity) {
  return price * quantiy;
}
`,
    right: `export function totalOf(price, quantity) {
  return price * quantity;
}
`
  },
  {
    rule: 'no-unexpected-multiline',
    summary:
      'End the line with a semicolon when the next one starts with `(`, `[` or a backtick. Otherwise JavaScript reads both lines as one expression.',
    wrong: `export function greet(first, second) {
  const greeting = 'Hello'
  [first, second].forEach((name) => console.log(greeting, name));
}
`,
    right: `export function greet(first, second) {
  const greeting = 'Hello';
  [first, second].forEach((name) => console.log(greeting, name));
}
`
  },
  {
    rule: 'no-unreachable',
    summary:
      'Remove code after `return`, `throw`, `break` or `continue`, or move it before that line. It never runs.',
    wrong: `export function closeOrder(order) {
  return { ...order, isOpen: false };
  console.log('Order closed');
}
`,
    right: `export function closeOrder(order) {
  console.log('Order closed');
  return { ...order, isOpen: false };
}
`
  },
  {
    rule: 'no-unsafe-finally',
    summary:
      'Do not use `return`, `throw`, `break` or `continue` in a `finally` block. It replaces the result or the error of the `try` block.',
    wrong: `export function readOrder(text) {
  try {
    return JSON.parse(text);
  } finally {
    return null;
  }
}
`,
    right: `export function readOrder(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
`
  },
  {
    rule: 'no-unsafe-negation',
    summary:
      'Put parentheses around the whole test when you negate `in` or `instanceof`. Without them `!` changes only the left value.',
    wrong: `export function isMissing(product, prices) {
  return !product in prices;
}
`,
    right: `export function isMissing(product, prices) {
  return !(product in prices);
}
`
  },
  {
    rule: 'no-unsafe-optional-chaining',
    summary:
      'Do not use the result of `?.` where `undefined` throws an error, such as in destructuring. Add a default with `??`.',
    wrong: `export function cityOf(user) {
  const { city } = user?.address;

  return city;
}
`,
    right: `export function cityOf(user) {
  const { city } = user?.address ?? {};

  return city;
}
`
  },
  {
    rule: 'no-unused-labels',
    summary: 'Remove a label that no `break` or `continue` uses.',
    wrong: `export function printOrders(orders) {
  orderLoop: for (const order of orders) {
    console.log(order.id);
  }
}
`,
    right: `export function printOrders(orders) {
  for (const order of orders) {
    console.log(order.id);
  }
}
`
  },
  {
    rule: 'no-unused-private-class-members',
    summary:
      'Remove a private `#` member that the class never reads, or use it.',
    wrong: `export class Cart {
  #currency = 'EUR';

  format(price) {
    return \`\${price} EUR\`;
  }
}
`,
    right: `export class Cart {
  #currency = 'EUR';

  format(price) {
    return \`\${price} \${this.#currency}\`;
  }
}
`
  },
  {
    rule: 'no-unused-vars',
    summary:
      'Remove variables, functions, imports, parameters and caught errors that you never use.',
    wrong: `export function totalOf(price, quantity) {
  const tax = price * 0.2;

  return price * quantity;
}
`,
    right: `export function totalOf(price, quantity) {
  return price * quantity;
}
`,
    note: 'An unused parameter is allowed when a later parameter is used.'
  },
  {
    rule: 'no-useless-backreference',
    summary:
      'Use a backreference such as `\\1` only after the group it repeats. Before the group it matches empty text.',
    wrong: `export const quotedText = /^\\1.*(['"])$/;
`,
    right: `export const quotedText = /^(['"]).*\\1$/;
`
  },
  {
    rule: 'no-useless-catch',
    summary:
      'Remove a `catch` that only throws the same error again. Keep it only if it does something with the error.',
    wrong: `export async function loadOrders() {
  try {
    return await fetch('/orders');
  } catch (error) {
    throw error;
  }
}
`,
    right: `export async function loadOrders() {
  return await fetch('/orders');
}
`
  },
  {
    rule: 'no-useless-escape',
    summary:
      'Remove a backslash in front of a character that does not need one.',
    wrong: `export const userName = /^[\\w\\.]+$/;
`,
    right: `export const userName = /^[\\w.]+$/;
`,
    note: "In a string for `new RegExp()` the backslash itself has to be escaped: write `'\\\\d'`, not `'\\d'`."
  },
  {
    rule: 'no-with',
    summary:
      'Do not use `with`, because it hides where a name comes from. Name the object, or destructure it.',
    wrong: {
      'x.cjs': `exports.areaOf = (box) => {
  with (box) {
    return width * height;
  }
};
`
    },
    right: {
      'x.cjs': `exports.areaOf = (box) => {
  const { width, height } = box;

  return width * height;
};
`
    }
  },
  {
    rule: 'preserve-caught-error',
    summary:
      'Pass the caught error as `cause` when you throw a new one. Otherwise the original message and stack are lost.',
    wrong: `export function parseOrder(text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error('The order is not valid JSON');
  }
}
`,
    right: `export function parseOrder(text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error('The order is not valid JSON', { cause: error });
  }
}
`
  },
  {
    rule: 'require-yield',
    summary:
      'Use `yield` in every generator function. If there is nothing to yield, remove the `*`.',
    wrong: `export function* pageNumbers(count) {
  for (let page = 1; page <= count; page++) {
    console.log(page);
  }
}
`,
    right: `export function* pageNumbers(count) {
  for (let page = 1; page <= count; page++) {
    yield page;
  }
}
`
  },
  {
    rule: 'use-isnan',
    summary:
      'Check for `NaN` with `Number.isNaN()`. A comparison such as `=== NaN` is always false.',
    wrong: `export function isMissingPrice(price) {
  return price === NaN;
}
`,
    right: `export function isMissingPrice(price) {
  return Number.isNaN(price);
}
`
  },
  {
    rule: 'valid-typeof',
    summary:
      'Compare `typeof` only with a type name that exists, such as `string`, `number` or `undefined`.',
    wrong: `export function isText(value) {
  return typeof value === 'strnig';
}
`,
    right: `export function isText(value) {
  return typeof value === 'string';
}
`
  }
];
