import type { RuleExample } from '../../common/rule-docs.type.ts';

const ORDER_TYPE = `export type Order = {
  readonly id: string;
  readonly total: number;
};
`;

const PRICE_MAIN = `import { formatPrice } from './price';

document.title = formatPrice(20);
`;

export const TYPESCRIPT_LOCAL_EXAMPLES: RuleExample[] = [
  {
    rule: 'local/arrow-fits-line',
    summary: 'Keep the body of an arrow function without braces on one line. If it needs more lines, add braces and a `return`.',
    wrong: `type Cart = { readonly itemCount: number; readonly hasAddress: boolean };

const canCheckOut = (cart: Cart): boolean =>
  cart.itemCount > 0 &&
  cart.hasAddress;
`,
    right: `type Cart = { readonly itemCount: number; readonly hasAddress: boolean };

const canCheckOut = (cart: Cart): boolean => {
  return cart.itemCount > 0 && cart.hasAddress;
};
`,
    note: 'An object in parentheses, `() => ({ … })`, may use several lines.'
  },
  {
    rule: 'local/call-result-name',
    summary:
      'Give the result of a function call a name before you read a property from it. After `inject()`, name the service before any use.',
    wrong: `type User = { readonly name: string };

declare const findUser: (id: number) => User;

export const userName = findUser(1).name;
`,
    right: `type User = { readonly name: string };

declare const findUser: (id: number) => User;

const user = findUser(1);

export const userName = user.name;
`,
    note: '`const { name } = findUser(1)` is fine too, and so is a method call, `getItems().map(…)`. Instead of `inject(Device).isOnline`, write one field for `inject(Device)` and a second one that reads `this.device.isOnline`. An Angular signal may be read directly, `user().name`. ESLint knows signals by their type. Oxlint has no types, so it does not report `getData().name` or any other call without arguments, except `inject()`. The rule is off in test code.'
  },
  {
    rule: 'local/chain-fits-line',
    summary: 'Keep two or more chained calls on one line. If they do not fit, give the result of the first calls a name.',
    wrong: `type User = { readonly name: string; readonly isActive: boolean };

declare const users: User[];

const names = users
  .filter((user) => user.isActive)
  .map((user) => user.name);
`,
    right: `type User = { readonly name: string; readonly isActive: boolean };

declare const users: User[];

const activeUsers = users.filter((user) => user.isActive);
const names = activeUsers.map((user) => user.name);
`
  },
  {
    rule: 'local/chain-receiver-name',
    summary: 'Give an expression in parentheses, an array or an object a name before you read a property or call a method on it.',
    wrong: `type User = { readonly name: string; readonly nickname?: string };

const labelOf = (user: User): string => {
  return (user.nickname ?? user.name).toUpperCase();
};
`,
    right: `type User = { readonly name: string; readonly nickname?: string };

const labelOf = (user: User): string => {
  const displayName = user.nickname ?? user.name;

  return displayName.toUpperCase();
};
`
  },
  {
    rule: 'local/explicit-accessibility',
    summary: 'Write `public`, `private` or `protected` in front of every class member, also the constructor.',
    wrong: `class Cart {
  readonly items: string[] = [];

  add(item: string): void {
    this.items.push(item);
  }
}
`,
    right: `class Cart {
  private readonly items: string[] = [];

  public add(item: string): void {
    this.items.push(item);
  }
}
`,
    note: 'The automatic fix always writes `public`. Change it to `private` where nothing outside the class uses the member.'
  },
  {
    rule: 'local/max-condition-operands',
    summary: 'Join at most 3 parts with `&&` or `||` in an `if`. Give some of them a name first.',
    wrong: `type User = { readonly isActive: boolean; readonly isVerified: boolean };
type Cart = { readonly itemCount: number; readonly isLocked: boolean };

const errorOf = (user: User, cart: Cart): string | null => {
  if (user.isActive && user.isVerified && cart.itemCount > 0 && !cart.isLocked) return null;

  return 'You cannot check out yet';
};
`,
    right: `type User = { readonly isActive: boolean; readonly isVerified: boolean };
type Cart = { readonly itemCount: number; readonly isLocked: boolean };

const errorOf = (user: User, cart: Cart): string | null => {
  const isUserReady = user.isActive && user.isVerified;
  const isCartReady = cart.itemCount > 0 && !cart.isLocked;

  if (isUserReady && isCartReady) return null;

  return 'You cannot check out yet';
};
`
  },
  {
    rule: 'local/named-callback',
    summary: 'Pass a function with two or more statements by its name. Write the function above the call.',
    wrong: `type Order = { readonly id: string; readonly total: number };

declare const orders: Order[];

orders.forEach((order) => {
  const label = \`\${order.id}: \${order.total}\`;

  console.info(label);
});
`,
    right: `type Order = { readonly id: string; readonly total: number };

declare const orders: Order[];

const printOrder = (order: Order): void => {
  const label = \`\${order.id}: \${order.total}\`;

  console.info(label);
};

orders.forEach(printOrder);
`,
    note: 'Only the statements directly in the body count, so an `if` with five lines is one statement. `computed`, `effect`, `linkedSignal`, `afterNextRender`, `afterRenderEffect`, `Promise` and `Observable` take a long callback. The rule is off in test code.'
  },
  {
    rule: 'local/no-call-in-condition',
    summary: 'Do not call a function inside an `if` condition. Store the result in a `const` with a clear name and check that.',
    wrong: `const errorOf = (email: string): string | null => {
  if (!email.includes('@')) return 'Enter a full email address';

  return null;
};
`,
    right: `const errorOf = (email: string): string | null => {
  const hasAtSign = email.includes('@');

  if (!hasAtSign) return 'Enter a full email address';

  return null;
};
`,
    note: 'Calls of type guards (`value is User`) and calls without arguments on `this`, such as `this.isOpen()`, are allowed.'
  },
  {
    rule: 'local/no-commented-out-code',
    summary: 'Delete code instead of commenting it out. Version control keeps the old lines.',
    wrong: `const saveOrder = (id: number): string => {
  // const total = sumOf(id);
  return \`Saved \${id}\`;
};
`,
    right: `const saveOrder = (id: number): string => {
  // The total is not part of the message, because the server counts it.
  return \`Saved \${id}\`;
};
`,
    note: 'Words, lint directives, links, license headers and examples in JSDoc are allowed.'
  },
  {
    rule: 'local/no-grouped-condition',
    summary: 'Do not mix `&&` and `||` in one condition. Give the part in parentheses a name.',
    wrong: `type User = { readonly isActive: boolean; readonly isAdmin: boolean; readonly isOwner: boolean };

const canEdit = (user: User): boolean => {
  if (user.isActive && (user.isAdmin || user.isOwner)) return true;

  return false;
};
`,
    right: `type User = { readonly isActive: boolean; readonly isAdmin: boolean; readonly isOwner: boolean };

const canEdit = (user: User): boolean => {
  const hasEditRole = user.isAdmin || user.isOwner;

  if (user.isActive && hasEditRole) return true;

  return false;
};
`
  },
  {
    rule: 'local/no-inline-object-types',
    summary:
      'Give every object type a name with `type`. Do not write its properties directly in a parameter, a property or a generic.',
    wrong: `const labelOf = (order: { readonly id: string; readonly total: number }): string => {
  return \`\${order.id}: \${order.total}\`;
};
`,
    right: `type Order = { readonly id: string; readonly total: number };

const labelOf = (order: Order): string => {
  return \`\${order.id}: \${order.total}\`;
};
`
  },
  {
    rule: 'local/no-inline-return-object',
    summary: 'Store an object in a `const` with a clear name before you return it.',
    wrong: `type Size = { readonly width: number; readonly height: number };

const doubled = (size: Size): Size => {
  return { width: size.width * 2, height: size.height * 2 };
};
`,
    right: `type Size = { readonly width: number; readonly height: number };

const doubled = (size: Size): Size => {
  const doubledSize: Size = { width: size.width * 2, height: size.height * 2 };

  return doubledSize;
};
`,
    note: '`eslint --fix` does this when the function declares its return type. It names the constant after the type, or `result` when that name is in use.'
  },
  {
    rule: 'local/no-inner-function',
    summary: 'Do not write a named function inside another function when it can stand outside. Pass the values it needs as arguments.',
    wrong: `const pricesWithTax = (prices: number[], rate: number): number[] => {
  const withTax = (price: number): number => price * (1 + rate);

  return prices.map((price) => withTax(price));
};
`,
    right: `const withTax = (price: number, rate: number): number => price * (1 + rate);

const pricesWithTax = (prices: number[], rate: number): number[] => {
  return prices.map((price) => withTax(price, rate));
};
`,
    note: 'A function that uses `this` or a variable that changes may stay inside. So may a callback that you pass on by its name, when it uses values from around it. When it uses nothing from around it, move it out. The rule is off in test code.'
  },
  {
    rule: 'local/no-nested-object-value',
    summary: 'Keep the values in an object simple. Give a nested object, a list of objects, a `? :` or a chain of calls a name first.',
    wrong: `const order = {
  id: 'A-17',
  customer: { name: 'Ada', city: 'London' }
};
`,
    right: `const customer = { name: 'Ada', city: 'London' };
const order = { id: 'A-17', customer };
`,
    note: 'Files such as `vite.config.ts` and `order.schema.ts`, and objects passed to a decorator, are not checked.'
  },
  {
    rule: 'local/no-spread-expression',
    summary: 'Write only a name or a property after `...`. Store the result of a call or a calculation in a `const` first.',
    wrong: `const withItem = (item: string, saved?: string[]): string[] => {
  return [...(saved ?? []), item];
};
`,
    right: `const withItem = (item: string, saved?: string[]): string[] => {
  const savedItems = saved ?? [];

  return [...savedItems, item];
};
`
  },
  {
    rule: 'local/no-unused-exports',
    summary: 'Remove `export` from code that no other file imports. Delete the code if its own file does not use it either.',
    wrong: {
      'price.ts': `export const CURRENCY = 'EUR';

export const formatPrice = (price: number): string => \`\${price} \${CURRENCY}\`;
`,
      'main.ts': PRICE_MAIN
    },
    right: {
      'price.ts': `const CURRENCY = 'EUR';

export const formatPrice = (price: number): string => \`\${price} \${CURRENCY}\`;
`,
      'main.ts': PRICE_MAIN
    },
    note: 'Files that are read from outside, such as `main.ts`, `src/index.ts`, `public-api.ts`, specs and stories, are not checked. An `index.ts` in a deeper folder is.'
  },
  {
    rule: 'local/one-line-guard',
    summary:
      'Write an `if` that only returns, throws, continues or breaks on one line without braces, when it fits in 135 characters.',
    wrong: `const initialOf = (name: string): string => {
  if (name === '') {
    return '?';
  }

  return name.charAt(0);
};
`,
    right: `const initialOf = (name: string): string => {
  if (name === '') return '?';

  return name.charAt(0);
};
`
  },
  {
    rule: 'local/readonly-type-properties',
    summary:
      'Write `readonly` in front of properties with a simple type, such as `string`, `number` or `boolean`. Write arrays as `string[]`, without `readonly`.',
    wrong: `type Order = {
  id: string;
  total: number;
  items: readonly string[];
};
`,
    right: `type Order = {
  readonly id: string;
  readonly total: number;
  items: string[];
};
`
  },
  {
    rule: 'local/ternary-branch-shape',
    summary:
      'Use only names, fixed values and properties as the two results of `? :`. Store calls and calculations in a `const` first.',
    wrong: `const priceOf = (price: number, isMember: boolean): number => {
  return isMember ? price * 0.9 : price;
};
`,
    right: `const priceOf = (price: number, isMember: boolean): number => {
  const memberPrice = price * 0.9;

  return isMember ? memberPrice : price;
};
`
  },
  {
    rule: 'local/test-file-shape',
    summary:
      'Keep test data in the folders below `test/`. Name a stub in capitals with `_STUB` at the end and give it a type. Name a mock with `Mock` at the end.',
    wrong: {
      'orders/test/stubs/order.stub.ts': `export const order = { id: 'A-17', total: 20 };
`,
      'orders/common/order.type.ts': ORDER_TYPE
    },
    right: {
      'orders/test/stubs/order.stub.ts': `import type { Order } from '../../common/order.type';

export const ORDER_STUB: Order = { id: 'A-17', total: 20 };
`,
      'orders/common/order.type.ts': ORDER_TYPE
    },
    note: 'Stubs belong in `test/stubs/`, mocks in `test/mocks/`, fixtures in `test/fixtures/` and helpers for specs in `test/utils/*.spec.util.ts`.'
  },
  {
    rule: 'local/type-placement',
    summary:
      'Put exported types in a `common/*.type.ts` file and import them from there. Keep constants, functions and classes out of `*.type.ts` files. Export only constants from a `*.const.ts` file.',
    wrong: {
      'orders/order-label.ts': `export type Order = {
  readonly id: string;
  readonly total: number;
};

export const orderLabel = (order: Order): string => \`\${order.id}: \${order.total}\`;
`
    },
    right: {
      'orders/order-label.ts': `import type { Order } from './common/order.type';

export const orderLabel = (order: Order): string => \`\${order.id}: \${order.total}\`;
`,
      'orders/common/order.type.ts': ORDER_TYPE
    },
    note: 'A type that only its own file uses may stay there, without `export`.'
  },
  {
    rule: 'local/util-purity',
    summary:
      'Name each file in a `utils/` folder `*.util.ts`, and make the result of its functions depend only on their parameters. Pass in the time, a random value or the content of a file, and keep no state in the file.',
    wrong: {
      'orders/utils/is-overdue.util.ts': `export const isOverdue = (dueDate: Date): boolean => dueDate.getTime() < Date.now();
`
    },
    right: {
      'orders/utils/is-overdue.util.ts': `export const isOverdue = (dueDate: Date, now: Date): boolean => dueDate < now;
`
    }
  },
  {
    rule: 'no-restricted-syntax',
    summary:
      'Do not use `enum` or `namespace`. Node.js runs TypeScript by removing the types, and these two need to be compiled. Use a union of fixed values, or an object with `as const`.',
    wrong: `enum OrderStatus {
  Open = 'open',
  Paid = 'paid'
}

const isPaid = (status: OrderStatus): boolean => status === OrderStatus.Paid;
`,
    right: `type OrderStatus = 'open' | 'paid';

const isPaid = (status: OrderStatus): boolean => status === 'paid';
`,
    note: 'The rule also reports `namespace`: export from a file of its own instead. `declare enum` and `declare namespace` are allowed. It also reports `typeof` and `ReturnType` in a type, such as `private timer: ReturnType<typeof setTimeout>`, because they hide the type: use the exported type, or give it a name once, as in `type Timer = ReturnType<typeof setTimeout>`. Inside a type alias they are allowed, but not in a member of an object type there. `Meta<typeof Button>` of Storybook is allowed too. It also reports `void firstValueFrom(...)` and `void lastValueFrom(...)`, because `void` hides the error: await the promise, or handle the error with `catchError` in the pipe or with `.catch()`. The `angular`, `vitest` and `fastify` presets add their own entries to this rule. Two of `angular` are about places: a function beside an Angular route table, and a literal or an environment value as the development mode of NGXS.'
  }
];
