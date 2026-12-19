import type { RuleExample } from '../../common/rule-docs.type.ts';

export const TYPESCRIPT_OWN_EXAMPLES: RuleExample[] = [
  {
    rule: '@typescript-eslint/adjacent-overload-signatures',
    summary: 'Keep all overloads of one function or method next to each other, so that none of them is overlooked.',
    wrong: `export type OrderApi = {
  find(id: number): Order;
  remove(id: number): void;
  find(ids: number[]): Order[];
};

type Order = { readonly id: number };
`,
    right: `export type OrderApi = {
  find(id: number): Order;
  find(ids: number[]): Order[];
  remove(id: number): void;
};

type Order = { readonly id: number };
`
  },
  {
    rule: '@typescript-eslint/explicit-function-return-type',
    summary: 'Write the return type of every function and method. A change in the body can then not change the type without an error.',
    wrong: `const withTax = (price: number) => price * 1.2;

console.warn(withTax(100));
`,
    right: `const withTax = (price: number): number => price * 1.2;

console.warn(withTax(100));
`
  },
  {
    rule: '@typescript-eslint/parameter-properties',
    summary:
      'Declare class fields in the class body and assign them in the constructor. Do not write `private`, `public`, `protected` or `readonly` before a constructor parameter.',
    wrong: `export class PriceLabel {
  public constructor(private readonly currency: string) {}

  public format(price: number): string {
    return \`\${price} \${this.currency}\`;
  }
}
`,
    right: `export class PriceLabel {
  private readonly currency: string;

  public constructor(currency: string) {
    this.currency = currency;
  }

  public format(price: number): string {
    return \`\${price} \${this.currency}\`;
  }
}
`,
    note: 'Tools that only remove the types, such as Node.js, cannot run the code in Wrong.'
  },
  {
    rule: '@typescript-eslint/no-empty-function',
    summary: 'Do not leave the body of a function empty. It is often unfinished code or hides an error.',
    wrong: `const saveDraft = async (): Promise<Response> => fetch('/draft');

await saveDraft().catch(() => {});
`,
    right: `const saveDraft = async (): Promise<Response> => fetch('/draft');

await saveDraft().catch((error: unknown) => {
  console.error('The draft was not saved', error);
});
`,
    note: 'If the function must stay empty, write a comment in its body that says why. The rule accepts that.'
  },
  {
    rule: '@typescript-eslint/no-use-before-define',
    summary:
      'Define variables, functions, classes and types above the code that uses them. A `const` that is read too early throws an error.',
    wrong: `export const withTax = (price: number): number => price * TAX;

const TAX = 1.2;
`,
    right: `const TAX = 1.2;

export const withTax = (price: number): number => price * TAX;
`
  },
  {
    rule: '@typescript-eslint/no-unsafe-assignment',
    summary:
      'Do not store a value of type `any` in a variable or property, because TypeScript stops checking it. Give the variable the type `unknown` and check the value before you use it.',
    wrong: `const settings = JSON.parse('{ "theme": "dark" }');

console.warn(settings);
`,
    right: `const settings: unknown = JSON.parse('{ "theme": "dark" }');

console.warn(settings);
`,
    note: '`JSON.parse` and `response.json()` return `any`.'
  },
  {
    rule: '@typescript-eslint/no-unsafe-call',
    summary:
      'Do not call a value of type `any`, because TypeScript cannot check that it is a function or that the arguments fit. Give it a function type.',
    wrong: `declare const trackEvent: any;

trackEvent('checkout');
`,
    right: `declare const trackEvent: (name: string) => void;

trackEvent('checkout');
`
  },
  {
    rule: '@typescript-eslint/no-unsafe-member-access',
    summary:
      'Do not read a property of a value of type `any`, because TypeScript cannot check that the property exists. Use `unknown` and check for the property first.',
    wrong: `const settings = JSON.parse('{ "theme": "dark" }');

console.warn(settings.theme);
`,
    right: `const settings: unknown = JSON.parse('{ "theme": "dark" }');
const isObject = typeof settings === 'object' && settings !== null;

if (isObject && 'theme' in settings) console.warn(settings.theme);
`
  },
  {
    rule: '@typescript-eslint/no-unsafe-return',
    summary:
      'Do not return a value of type `any`, because TypeScript then trusts the return type without a check. Check the value before you return it.',
    wrong: `export const readTheme = (text: string): string => {
  return JSON.parse(text);
};
`,
    right: `export const readTheme = (text: string): string => {
  const theme: unknown = JSON.parse(text);

  return typeof theme === 'string' ? theme : 'light';
};
`
  },
  {
    rule: '@typescript-eslint/no-unsafe-argument',
    summary:
      'Do not pass a value of type `any` to a function, because TypeScript then accepts it for every parameter type. Check the value first.',
    wrong: `const setTheme = (theme: string): void => {
  document.body.className = theme;
};

setTheme(JSON.parse('"dark"'));
`,
    right: `const setTheme = (theme: string): void => {
  document.body.className = theme;
};

const theme: unknown = JSON.parse('"dark"');

if (typeof theme === 'string') setTheme(theme);
`
  },
  {
    rule: '@typescript-eslint/no-generated-empty-object-type',
    summary:
      'Do not build a type that has no properties left, for example with `Omit` or `Pick`. The result is `{}`, which accepts almost every value.',
    wrong: `type User = {
  readonly id: number;
  readonly name: string;
};

export type NewUser = Omit<User, 'id' | 'name'>;
`,
    right: `type User = {
  readonly id: number;
  readonly name: string;
};

export type NewUser = Omit<User, 'id'>;
`
  },
  {
    rule: '@typescript-eslint/no-unsafe-enum-assignment',
    summary: 'Where an enum is expected, use a member of that enum, not its number or text.',
    wrong: `import { ChangeDetectionStrategy } from '@angular/core';

export const strategy: ChangeDetectionStrategy = 0;
`,
    right: `import { ChangeDetectionStrategy } from '@angular/core';

export const strategy: ChangeDetectionStrategy = ChangeDetectionStrategy.OnPush;
`,
    note: 'This is for enums from packages. The preset does not allow enums in your own code.'
  },
  {
    rule: '@typescript-eslint/no-unsafe-class-instance-assignment',
    summary:
      'Where an instance of a class is expected, create one with `new`. An object with the same fields is not an instance: `instanceof` is false and the constructor never ran.',
    wrong: `class User {
  public constructor(public readonly name: string) {}
}

export const user: User = { name: 'Ada' };
`,
    right: `class User {
  public constructor(public readonly name: string) {}
}

export const user: User = new User('Ada');
`,
    note: 'Data from a server is never an instance, and `http.get<User>()` hides that from this rule. Describe such data with a `type`. Test files and `.stub.ts`, `.mock.ts` and `.spec.util.ts` files may use plain objects.'
  },
  {
    rule: '@typescript-eslint/explicit-module-boundary-types',
    summary:
      'Write the parameter types and the return type of every exported function and public method, and do not use `any` for a parameter.',
    wrong: `export const priceLabel = (price: any): string => \`\${price} EUR\`;
`,
    right: `export const priceLabel = (price: number): string => \`\${price} EUR\`;
`
  },
  {
    rule: '@typescript-eslint/no-non-null-assertion',
    summary:
      'Do not use `!` to say that a value is never `null` or `undefined`. Handle the missing value, for example with `?.`, `??` or an `if`.',
    wrong: `document.querySelector('form')!.reset();
`,
    right: `document.querySelector('form')?.reset();
`
  },
  {
    rule: '@typescript-eslint/prefer-nullish-coalescing',
    summary: 'Use `??` instead of `||` for a default value. `||` also replaces `0`, `false` and empty text.',
    wrong: `type ListOptions = { readonly limit?: number };

export const limitOf = ({ limit }: ListOptions): number => limit || 10;
`,
    right: `type ListOptions = { readonly limit?: number };

export const limitOf = ({ limit }: ListOptions): number => limit ?? 10;
`,
    note: 'With a `limit` of `0`, Wrong returns `10` and Right returns `0`.'
  },
  {
    rule: '@typescript-eslint/prefer-optional-chain',
    summary: 'Use `?.` to read a property of a value that can be missing, instead of checking the value with `&&` first.',
    wrong: `type Address = { readonly city: string };

export const isLocal = (address?: Address): boolean => {
  return address !== undefined && address.city === 'Berlin';
};
`,
    right: `type Address = { readonly city: string };

export const isLocal = (address?: Address): boolean => {
  return address?.city === 'Berlin';
};
`
  },
  {
    rule: '@typescript-eslint/no-floating-promises',
    summary:
      'Use `await` on every promise, or handle its error with `.catch()`. Otherwise an error in it is lost and the code runs on too early.',
    wrong: `const saveOrder = async (): Promise<Response> => fetch('/orders');

saveOrder();
`,
    right: `const saveOrder = async (): Promise<Response> => fetch('/orders');

await saveOrder();
`,
    note: 'If you do not want to wait for the promise, write `void saveOrder();`.'
  },
  {
    rule: '@typescript-eslint/no-misused-promises',
    summary:
      'Do not pass an `async` function where nobody waits for its promise, such as `forEach`, and do not use a promise as a condition.',
    wrong: `const sendInvoice = async (id: number): Promise<Response> => {
  return fetch(\`/invoices/\${id}\`);
};

[1, 2].forEach(async (id) => {
  await sendInvoice(id);
});
`,
    right: `const sendInvoice = async (id: number): Promise<Response> => {
  return fetch(\`/invoices/\${id}\`);
};

for (const id of [1, 2]) {
  await sendInvoice(id);
}
`,
    note: 'A promise in an `if` without `await` is always true, also when it resolves to `false`.'
  },
  {
    rule: '@typescript-eslint/no-deprecated',
    summary: 'Do not use anything marked `@deprecated`. The message repeats the reason its author gave.',
    wrong: `/** @deprecated Use \`priceOf\` instead. */
const getPrice = (net: number): number => net * 1.2;

export const total = getPrice(100);
`,
    right: `const priceOf = (net: number): number => net * 1.2;

export const total = priceOf(100);
`
  },
  {
    rule: '@typescript-eslint/promise-function-async',
    summary:
      'Add `async` to every function that returns a promise. Every error then arrives as a rejected promise, never as a direct throw.',
    wrong: `export const loadOrders = (): Promise<Response> => fetch('/orders');
`,
    right: `export const loadOrders = async (): Promise<Response> => fetch('/orders');
`
  },
  {
    rule: '@typescript-eslint/await-thenable',
    summary: 'Use `await` only on a promise. Remove it from other values, or call the function that returns the promise.',
    wrong: `const addTax = (price: number): number => price * 1.2;

export const total = await addTax(100);
`,
    right: `const addTax = (price: number): number => price * 1.2;

export const total = addTax(100);
`
  },
  {
    rule: '@typescript-eslint/no-inferrable-types',
    summary:
      'Leave out the type of a variable or parameter that starts with a number, text or boolean. TypeScript reads it from the value.',
    wrong: `export const pageSize: number = 20;
`,
    right: `export const pageSize = 20;
`
  },
  {
    rule: '@typescript-eslint/only-throw-error',
    summary: 'Throw an `Error` object, not text or another value. Only an `Error` has a stack trace that shows where it came from.',
    wrong: `export const checkCart = (items: string[]): void => {
  if (items.length === 0) throw 'The cart is empty';
};
`,
    right: `export const checkCart = (items: string[]): void => {
  if (items.length === 0) throw new Error('The cart is empty');
};
`
  },
  {
    rule: '@typescript-eslint/no-array-delete',
    summary: 'Remove array items with `splice`, not with `delete`. `delete` leaves an empty place and does not change the length.',
    wrong: `const cart = ['apple', 'bread', 'milk'];

delete cart[1];
`,
    right: `const cart = ['apple', 'bread', 'milk'];

cart.splice(1, 1);
`
  },
  {
    rule: '@typescript-eslint/return-await',
    summary:
      'Write `return await` for a promise inside `try`, so that `catch` gets its error. Outside `try` and `catch`, return the promise without `await`.',
    wrong: `export const loadOrders = async (): Promise<Response> => {
  try {
    return fetch('/orders');
  } catch {
    return Response.json([]);
  }
};
`,
    right: `export const loadOrders = async (): Promise<Response> => {
  try {
    return await fetch('/orders');
  } catch {
    return Response.json([]);
  }
};
`
  },
  {
    rule: '@typescript-eslint/require-await',
    summary: 'Remove `async` from a function that does not use `await`, or add the missing `await`.',
    wrong: `export const readTheme = async (): Promise<string> => {
  return localStorage.getItem('theme') ?? 'light';
};
`,
    right: `export const readTheme = (): string => {
  return localStorage.getItem('theme') ?? 'light';
};
`
  },
  {
    rule: '@typescript-eslint/restrict-template-expressions',
    summary:
      'Do not put objects or arrays into a template literal, because an object is printed as `[object Object]`. Use one of its properties or turn it into text first.',
    wrong: `type User = { readonly name: string };

export const greet = (user: User): string => \`Hello \${user}\`;
`,
    right: `type User = { readonly name: string };

export const greet = (user: User): string => \`Hello \${user.name}\`;
`
  },
  {
    rule: '@typescript-eslint/restrict-plus-operands',
    summary: 'Use `+` only with numbers and text, not with objects or arrays. An object is added as the text `[object Object]`.',
    wrong: `type Price = { readonly amount: number };

export const label = (price: Price): string => price + ' EUR';
`,
    right: `type Price = { readonly amount: number };

export const label = (price: Price): string => price.amount + ' EUR';
`
  },
  {
    rule: '@typescript-eslint/no-shadow',
    summary:
      'Do not give a variable or parameter the name of one from an outer scope. Choose another name, so that it is clear which one is used.',
    wrong: `const price = 100;

export const withTax = (price: number): number => price * 1.2;

console.warn(withTax(price));
`,
    right: `const price = 100;

export const withTax = (netPrice: number): number => netPrice * 1.2;

console.warn(withTax(price));
`
  },
  {
    rule: '@typescript-eslint/switch-exhaustiveness-check',
    summary: 'Write a `case` for every value of the union type in a `switch`. A value that is added later is then reported here too.',
    wrong: `type Status = 'open' | 'paid' | 'canceled';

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
`,
    right: `type Status = 'open' | 'paid' | 'canceled';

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
`
  },
  {
    rule: '@typescript-eslint/no-useless-constructor',
    summary:
      'Remove a constructor that does nothing, or only passes its parameters on to `super`. The class works the same without it.',
    wrong: `export class Cart {
  public readonly items: string[] = [];

  public constructor() {}
}
`,
    right: `export class Cart {
  public readonly items: string[] = [];
}
`
  },
  {
    rule: '@typescript-eslint/dot-notation',
    summary:
      'Read a property with a dot, not with brackets and quotes. Use brackets only for names that do not work with a dot, such as `content-type`.',
    wrong: `const user = { name: 'Ada' };

console.warn(user['name']);
`,
    right: `const user = { name: 'Ada' };

console.warn(user.name);
`
  },
  {
    rule: '@typescript-eslint/no-unnecessary-condition',
    summary:
      'Remove a check whose result is always the same for the type of the value. If the value can really be missing, correct its type instead.',
    wrong: `type User = { readonly name: string };

export const nameOf = (user: User): string => user.name ?? 'Guest';
`,
    right: `type User = { readonly name: string };

export const nameOf = (user: User): string => user.name;
`
  },
  {
    rule: '@typescript-eslint/no-confusing-void-expression',
    summary: 'Do not return or store the result of a function that returns nothing. Call it in a line of its own.',
    wrong: `export const submit = (email: string): void => {
  if (email === '') return console.warn('Enter an email address');

  console.warn('Saved');
};
`,
    right: `export const submit = (email: string): void => {
  if (email === '') {
    console.warn('Enter an email address');

    return;
  }

  console.warn('Saved');
};
`,
    note: 'A short arrow function such as `() => console.warn(email)` is allowed.'
  },
  {
    rule: '@typescript-eslint/no-dynamic-delete',
    summary: 'Do not use `delete` with a key that is only known when the code runs. Use a `Map` for data whose keys come and go.',
    wrong: `const cart: Record<string, number> = { apple: 2, bread: 1 };

export const removeItem = (name: string): void => {
  delete cart[name];
};
`,
    right: `const cart = new Map([
  ['apple', 2],
  ['bread', 1]
]);

export const removeItem = (name: string): void => {
  cart.delete(name);
};
`
  },
  {
    rule: '@typescript-eslint/no-extraneous-class',
    summary: 'Do not write a class that has only static members or no members at all. Export functions and constants instead.',
    wrong: `export class PriceUtils {
  public static withTax(price: number): number {
    return price * 1.2;
  }
}
`,
    right: `export const withTax = (price: number): number => {
  return price * 1.2;
};
`,
    note: 'Classes with a decorator, such as Angular components, are allowed.'
  },
  {
    rule: '@typescript-eslint/no-invalid-void-type',
    summary:
      'Use `void` only as a return type or as a type argument such as `Promise<void>`. For a value that can be missing, use `undefined`.',
    wrong: `export type SearchState = {
  readonly query: string | void;
};
`,
    right: `export type SearchState = {
  readonly query: string | undefined;
};
`
  },
  {
    rule: '@typescript-eslint/unified-signatures',
    summary: 'Merge overloads that differ in only one parameter into one signature with a union type or an optional parameter.',
    wrong: `export type OrderApi = {
  remove(id: number): void;
  remove(id: string): void;
};
`,
    right: `export type OrderApi = {
  remove(id: number | string): void;
};
`
  },
  {
    rule: '@typescript-eslint/no-non-null-asserted-nullish-coalescing',
    summary: 'Remove the `!` before `??`. The `!` says that the value is never missing, and `??` is there for a missing value.',
    wrong: `type User = { readonly nickname?: string };

export const nameOf = (user: User): string => user.nickname! ?? 'Guest';
`,
    right: `type User = { readonly nickname?: string };

export const nameOf = (user: User): string => user.nickname ?? 'Guest';
`
  },
  {
    rule: '@typescript-eslint/prefer-find',
    summary: 'Use `find()` to get the first match, not `filter()` with `[0]`. `find()` stops at the first match.',
    wrong: `const prices = [5, 20, 80];

export const firstHighPrice = prices.filter((price) => price > 10)[0];
`,
    right: `const prices = [5, 20, 80];

export const firstHighPrice = prices.find((price) => price > 10);
`
  },
  {
    rule: '@typescript-eslint/prefer-for-of',
    summary: 'Use a `for-of` loop when the index is only used to read the item.',
    wrong: `const names = ['Ada', 'Grace'];

for (let index = 0; index < names.length; index++) {
  console.warn(names[index]);
}
`,
    right: `const names = ['Ada', 'Grace'];

for (const name of names) {
  console.warn(name);
}
`
  },
  {
    rule: '@typescript-eslint/prefer-includes',
    summary: 'Use `includes()` to check if a text or an array contains a value, instead of comparing `indexOf()` with `-1`.',
    wrong: `const roles = ['editor', 'admin'];

export const isAdmin = roles.indexOf('admin') !== -1;
`,
    right: `const roles = ['editor', 'admin'];

export const isAdmin = roles.includes('admin');
`
  },
  {
    rule: '@typescript-eslint/prefer-string-starts-ends-with',
    summary:
      'Use `startsWith()` and `endsWith()` to check the start or end of a text, instead of an index, `slice()` or a regular expression.',
    wrong: `export const isSecure = (url: string): boolean => /^https:/.test(url);
`,
    right: `export const isSecure = (url: string): boolean => url.startsWith('https:');
`
  },
  {
    rule: '@typescript-eslint/prefer-regexp-exec',
    summary:
      'Use `exec()` of the regular expression instead of `match()` of the text when you need one match. The result is the same.',
    wrong: `export const yearOf = (date: string): string | undefined => {
  return date.match(/\\d{4}/)?.[0];
};
`,
    right: `export const yearOf = (date: string): string | undefined => {
  return /\\d{4}/.exec(date)?.[0];
};
`,
    note: '`match()` with the `g` flag is allowed, because it returns all matches.'
  },
  {
    rule: '@typescript-eslint/no-base-to-string',
    summary:
      'Do not turn an object into text with `String()`, `toString()` or `join()` when it has no text form of its own. Use one of its properties.',
    wrong: `type Customer = { readonly name: string };

const customer: Customer = { name: 'Ann' };

export const greeting = 'Hello ' + String(customer);
`,
    right: `type Customer = { readonly name: string };

const customer: Customer = { name: 'Ann' };

export const greeting = 'Hello ' + customer.name;
`,
    note: 'Wrong gives the text `Hello [object Object]`.'
  },
  {
    rule: '@typescript-eslint/no-duplicate-type-constituents',
    summary: 'List each type in a union or intersection once. A repeated type has no effect, and often another type was meant.',
    wrong: `export type OrderStatus = 'open' | 'paid' | 'open';
`,
    right: `export type OrderStatus = 'open' | 'paid' | 'sent';
`
  },
  {
    rule: '@typescript-eslint/no-for-in-array',
    summary: 'Do not loop over an array with `for-in`. Use `for-of`, with `entries()` when you need the index.',
    wrong: `const products = ['apple', 'bread'];

for (const index in products) {
  console.warn(index + 1, products[index]);
}
`,
    right: `const products = ['apple', 'bread'];

for (const [index, product] of products.entries()) {
  console.warn(index + 1, product);
}
`,
    note: 'In a `for-in` loop the index is text, so Wrong writes `01` and `11` where Right writes `1` and `2`.'
  },
  {
    rule: '@typescript-eslint/no-implied-eval',
    summary:
      'Pass a function to `setTimeout` and `setInterval`, not text with code in it. TypeScript does not check that text, and a content security policy can block it.',
    wrong: `setTimeout('location.reload()', 1000);
`,
    right: `setTimeout(() => {
  location.reload();
}, 1000);
`
  },
  {
    rule: '@typescript-eslint/no-redundant-type-constituents',
    summary:
      'Leave out a type that another type in the same union already includes. With `string` in the union, TypeScript no longer checks or suggests the other texts.',
    wrong: `export type Size = 'small' | 'large' | string;
`,
    right: `export type Size = 'small' | 'large';
`,
    note: 'A type from an import that TypeScript cannot find counts as `any`, which includes every other type. Fix that import first.'
  },
  {
    rule: '@typescript-eslint/no-unnecessary-type-assertion',
    summary: 'Remove `as` and `!` where the value already has that type. They can hide a real error when the type changes later.',
    wrong: `const title = document.title;

export const heading = title!.toUpperCase();
`,
    right: `const title = document.title;

export const heading = title.toUpperCase();
`
  },
  {
    rule: '@typescript-eslint/no-unsafe-enum-comparison',
    summary: 'Compare an enum value with a member of that enum, not with its number or text.',
    wrong: `import { ChangeDetectionStrategy } from '@angular/core';

export const isOnPush = (strategy: ChangeDetectionStrategy): boolean => {
  return strategy === 0;
};
`,
    right: `import { ChangeDetectionStrategy } from '@angular/core';

export const isOnPush = (strategy: ChangeDetectionStrategy): boolean => {
  return strategy === ChangeDetectionStrategy.OnPush;
};
`,
    note: 'This is for enums from packages. The preset does not allow enums in your own code.'
  },
  {
    rule: '@typescript-eslint/no-unsafe-unary-minus',
    summary:
      'Put `-` only in front of a number. TypeScript also allows it in front of text and objects, where the result can be `NaN`.',
    wrong: `export const refundOf = (price: string): number => -price;
`,
    right: `export const refundOf = (price: number): number => -price;
`
  },
  {
    rule: '@typescript-eslint/prefer-promise-reject-errors',
    summary:
      'Reject a promise with an `Error` object, not with text or another value. Only an `Error` has a stack trace that shows where it came from.',
    wrong: `export const loadOrders = async (): Promise<Response> => {
  return Promise.reject('You are offline');
};
`,
    right: `export const loadOrders = async (): Promise<Response> => {
  return Promise.reject(new Error('You are offline'));
};
`
  },
  {
    rule: '@typescript-eslint/no-misused-spread',
    summary:
      'Do not spread a class instance, because the copy loses its methods. Create a new instance, or use a `type` for plain data.',
    wrong: `class Cart {
  public total = 0;

  public add(price: number): void {
    this.total += price;
  }
}

const cart = new Cart();

export const copy = { ...cart };
`,
    right: `type Cart = { readonly total: number };

const cart: Cart = { total: 0 };

export const copy = { ...cart };
`,
    note: 'Spreading a text, as in `[...name]`, is reported too, because it breaks some emojis apart.'
  },
  {
    rule: '@typescript-eslint/related-getter-setter-pairs',
    summary: 'Let a setter accept every value that its getter returns, so that `cart.count = cart.count` is valid.',
    wrong: `export class Cart {
  private items = 0;

  public get count(): number | string {
    return this.items;
  }

  public set count(value: number) {
    this.items = value;
  }
}
`,
    right: `export class Cart {
  private items = 0;

  public get count(): number {
    return this.items;
  }

  public set count(value: number | string) {
    this.items = Number(value);
  }
}
`
  },
  {
    rule: '@typescript-eslint/require-array-sort-compare',
    summary: 'Pass a compare function to `sort()` and `toSorted()`. Without one, numbers are sorted as text.',
    wrong: `export const prices = [10, 9, 1].toSorted();
`,
    right: `export const prices = [10, 9, 1].toSorted((a, b) => a - b);
`,
    note: 'Wrong gives `[1, 10, 9]`. Arrays of strings need no compare function.'
  },
  {
    rule: '@typescript-eslint/use-unknown-in-catch-callback-variable',
    summary: 'Give the error in a promise `.catch()` the type `unknown`, and check it before you use it.',
    wrong: `export const logFailure = async (request: Promise<void>): Promise<void> =>
  request.catch((error) => {
    console.error(error);
  });
`,
    right: `export const logFailure = async (request: Promise<void>): Promise<void> =>
  request.catch((error: unknown) => {
    console.error(error);
  });
`,
    note: 'RxJS `catchError` and the `error` callback of `subscribe` are not checked.'
  },
  {
    rule: '@typescript-eslint/unbound-method',
    summary:
      'Do not pass a method without its object, because `this` is then missing when the method runs. Call it inside an arrow function.',
    wrong: `class Cart {
  private total = 0;

  public add(price: number): void {
    this.total += price;
  }
}

const cart = new Cart();

[5, 10].forEach(cart.add);
`,
    right: `class Cart {
  private total = 0;

  public add(price: number): void {
    this.total += price;
  }
}

const cart = new Cart();

[5, 10].forEach((price) => {
  cart.add(price);
});
`,
    note: 'Static methods, such as `Validators.required` in Angular, are allowed. `.spec.ts`, `.test.ts` and `.e2e.ts` files may pass any method.'
  },
  {
    rule: '@typescript-eslint/consistent-type-assertions',
    summary:
      'Do not use `as` or `<Type>` to give a value another type, because TypeScript then does not check it. Declare the type of the variable or check the value. `as const` is allowed.',
    wrong: `type LoginForm = { readonly email: string; readonly password: string };

export const form = { email: '' } as LoginForm;
`,
    right: `type LoginForm = { readonly email: string; readonly password: string };

export const form: LoginForm = { email: '', password: '' };
`,
    note: 'Wrong hides that `password` is missing.'
  },
  {
    rule: '@typescript-eslint/consistent-type-definitions',
    summary: 'Describe objects with `type`, not with `interface`.',
    wrong: `export interface Product {
  readonly name: string;
  readonly price: number;
}
`,
    right: `export type Product = {
  readonly name: string;
  readonly price: number;
};
`
  },
  {
    rule: '@typescript-eslint/consistent-type-imports',
    summary: 'Import types in their own `import type` line. It is removed from the built code, so it never loads a file.',
    wrong: `import { Observable, of } from 'rxjs';

export const prices: Observable<number> = of(10, 20);
`,
    right: `import type { Observable } from 'rxjs';
import { of } from 'rxjs';

export const prices: Observable<number> = of(10, 20);
`
  },
  {
    rule: '@typescript-eslint/naming-convention',
    summary:
      'Write variables, functions and parameters in `camelCase` and types in `PascalCase`. Constants may also be in `UPPER_CASE`, and properties in `PascalCase` or `snake_case`. In types and object literals, properties may also be in `UPPER_CASE` or start with two underscores, such as `__typename`.',
    wrong: `type order_line = { readonly price: number };

export const Line_total = (line: order_line): number => line.price;
`,
    right: `type OrderLine = { readonly price: number };

export const lineTotal = (line: OrderLine): number => line.price;
`
  },
  {
    rule: '@typescript-eslint/prefer-readonly',
    summary: 'Add `readonly` to a private member that gets its value only where it is declared or in the constructor.',
    wrong: `export class OrderApi {
  private baseUrl = '/api/orders';

  public urlOf(id: number): string {
    return \`\${this.baseUrl}/\${id}\`;
  }
}
`,
    right: `export class OrderApi {
  private readonly baseUrl = '/api/orders';

  public urlOf(id: number): string {
    return \`\${this.baseUrl}/\${id}\`;
  }
}
`
  }
];
