import type { RuleExample } from '../../common/rule-docs.type.ts';

const numberedLines = (count: number, lineOf: (position: number) => string): string => {
  const lines = Array.from({ length: count }, (_, index) => lineOf(index + 1));

  return lines.join('\n');
};

const CART_TEXTS = `export const CART_TEXTS = {
${numberedLines(80, (position) => `  cart${position}: 'Cart text ${position}',`)}
};
`;

const ORDER_TEXTS = `export const ORDER_TEXTS = {
${numberedLines(80, (position) => `  order${position}: 'Order text ${position}',`)}
};
`;

const CART_ROUTES = numberedLines(30, (position) => `  router.add('/cart/step-${position}');`);

const ORDER_ROUTES = numberedLines(30, (position) => `  router.add('/orders/page-${position}');`);

const LONG_CONDITION_PARTS = [
  "total > 100 && (country === 'Germany' || country === 'Austria' ||",
  "country === 'Switzerland' || country === 'Luxembourg')"
];

const LONG_CONDITION = LONG_CONDITION_PARTS.join(' ');

export const BASE_OWN_EXAMPLES: RuleExample[] = [
  {
    rule: '@eslint-community/eslint-comments/no-unlimited-disable',
    summary: 'Name the rules that an `eslint-disable` comment turns off. Without names, it hides every problem, also new ones.',
    wrong: `// eslint-disable-next-line
console.log('Server started');
`,
    right: `// eslint-disable-next-line no-console -- the command line tool prints its result
console.log('Server started');
`
  },
  {
    rule: '@eslint-community/eslint-comments/require-description',
    summary:
      'Write the reason for an `eslint-disable` comment after `--`. A comment such as `/* eslint no-console: off */` needs one too.',
    wrong: `// eslint-disable-next-line no-console
console.log('Server started');
`,
    right: `// eslint-disable-next-line no-console -- the command line tool prints its result
console.log('Server started');
`,
    note: 'The comments `eslint-enable`, `global`, `globals` and `exported` need no reason.'
  },
  {
    rule: 'no-param-reassign',
    summary: 'Do not assign a new value to a parameter. Put the new value in a constant with its own name.',
    wrong: `export const greet = (name: string): string => {
  name = name.trim();

  return \`Hello \${name}\`;
};
`,
    right: `export const greet = (name: string): string => {
  const trimmedName = name.trim();

  return \`Hello \${trimmedName}\`;
};
`
  },
  {
    rule: 'no-alert',
    summary: 'Show messages and questions in the page instead of using `alert`, `confirm` or `prompt`, which block the whole page.',
    wrong: `export const showSaved = (): void => {
  alert('Order saved');
};
`,
    right: `export const showSaved = (status: HTMLElement): void => {
  status.textContent = 'Order saved';
};
`
  },
  {
    rule: 'no-console',
    summary: 'Remove `console.log` and other debug output before you commit. Only `console.warn` and `console.error` are allowed.',
    wrong: `export const parsePrice = (text: string): number => {
  console.log('price', text);

  return Number(text);
};
`,
    right: `export const parsePrice = (text: string): number => {
  return Number(text);
};
`,
    note: 'If users or operators need the message, write it with `console.warn` or `console.error`.'
  },
  {
    rule: 'no-debugger',
    summary: 'Remove `debugger` statements before you commit. They stop the program when the developer tools are open.',
    wrong: `export const addTax = (price: number): number => {
  debugger;

  return price * 1.2;
};
`,
    right: `export const addTax = (price: number): number => {
  return price * 1.2;
};
`
  },
  {
    rule: 'eqeqeq',
    summary: 'Compare with `===` and `!==`. `==` and `!=` convert the values first, so `0 == ""` is true.',
    wrong: `export const isEmpty = (count: number): boolean => count == 0;
`,
    right: `export const isEmpty = (count: number): boolean => count === 0;
`,
    note: '`value == null` is allowed, because it checks for `null` and `undefined` together.'
  },
  {
    rule: 'curly',
    summary: 'Put braces around the body of an `if`, `else` or loop when the body is not on the same line.',
    wrong: `export const discountOf = (total: number): number => {
  if (total > 100)
    return 10;

  return 0;
};
`,
    right: `export const discountOf = (total: number): number => {
  if (total > 100) {
    return 10;
  }

  return 0;
};
`,
    note: 'A body on the same line needs no braces: `if (total > 100) return 10;`.'
  },
  {
    rule: 'prefer-const',
    summary: 'Use `const` for a variable that never gets a new value.',
    wrong: `export const totalOf = (price: number, count: number): number => {
  let total = price * count;

  return total;
};
`,
    right: `export const totalOf = (price: number, count: number): number => {
  const total = price * count;

  return total;
};
`,
    note: 'A destructuring such as `let { price, count } = item` is reported only if none of its variables gets a new value.'
  },
  {
    rule: 'no-var',
    summary: 'Use `const` or `let` instead of `var`. A `var` is also visible outside the block it is written in.',
    wrong: `export var pageSize = 20;
`,
    right: `export const pageSize = 20;
`
  },
  {
    rule: 'object-shorthand',
    summary:
      'Use the short form in object literals: `name` instead of `name: name`, and `save() {}` instead of `save: function () {}`.',
    wrong: `export const createUser = (name: string): object => {
  return {
    name: name,
    greet: function () {
      return 'Hello';
    }
  };
};
`,
    right: `export const createUser = (name: string): object => {
  return {
    name,
    greet() {
      return 'Hello';
    }
  };
};
`
  },
  {
    rule: 'prefer-arrow-callback',
    summary: 'Pass an arrow function as a callback, not a `function`.',
    wrong: `export const trimAll = (names: string[]): string[] => {
  return names.map(function (name) {
    return name.trim();
  });
};
`,
    right: `export const trimAll = (names: string[]): string[] => {
  return names.map((name) => name.trim());
};
`
  },
  {
    rule: 'no-useless-concat',
    summary: 'Write one text instead of joining two fixed texts with `+`.',
    wrong: `export const message = 'Your order ' + 'is on its way';
`,
    right: `export const message = 'Your order is on its way';
`
  },
  {
    rule: 'prefer-template',
    summary: 'Build text from variables with a template literal, not with `+`.',
    wrong: `export const greet = (name: string): string => 'Hello ' + name + '!';
`,
    right: `export const greet = (name: string): string => \`Hello \${name}!\`;
`
  },
  {
    rule: 'no-nested-ternary',
    summary: 'Do not put a ternary (`a ? b : c`) inside another one. Use `if` statements with an early `return`.',
    wrong: `export const sizeOf = (weight: number): string => {
  return weight > 20 ? 'large' : weight > 5 ? 'medium' : 'small';
};
`,
    right: `export const sizeOf = (weight: number): string => {
  if (weight > 20) return 'large';

  if (weight > 5) return 'medium';

  return 'small';
};
`
  },
  {
    rule: 'no-useless-assignment',
    summary: 'Do not assign a value that is replaced or dropped before anything reads it.',
    wrong: `export const labelOf = (isPaid: boolean): string => {
  let label = '';

  label = isPaid ? 'Paid' : 'Open';

  return label;
};
`,
    right: `export const labelOf = (isPaid: boolean): string => {
  const label = isPaid ? 'Paid' : 'Open';

  return label;
};
`
  },
  {
    rule: 'no-object-constructor',
    summary: 'Create an empty object with `{}` instead of `new Object()`.',
    wrong: `export const filters = new Object();
`,
    right: `export const filters = {};
`
  },
  {
    rule: 'no-else-return',
    summary: 'Leave out `else` and `else if` after an `if` that returns. The code below runs only when the `if` did not return.',
    wrong: `export const shippingOf = (total: number): number => {
  if (total > 100) {
    return 0;
  } else {
    return 5;
  }
};
`,
    right: `export const shippingOf = (total: number): number => {
  if (total > 100) {
    return 0;
  }

  return 5;
};
`
  },
  {
    rule: 'no-multi-assign',
    summary: 'Write one assignment per statement instead of `a = b = c`.',
    wrong: `export const clearForm = (form: HTMLFormElement): void => {
  form.title = form.name = '';
};
`,
    right: `export const clearForm = (form: HTMLFormElement): void => {
  form.title = '';
  form.name = '';
};
`
  },
  {
    rule: 'radix',
    summary:
      'Give `parseInt` the number base as its second argument, usually `10`. Without it, text that starts with `0x` is read as a hexadecimal number.',
    wrong: `export const pageOf = (text: string): number => parseInt(text);
`,
    right: `export const pageOf = (text: string): number => parseInt(text, 10);
`
  },
  {
    rule: 'yoda',
    summary: 'In a comparison, write the variable first and the fixed value second.',
    wrong: `export const isPaid = (status: string): boolean => 'paid' === status;
`,
    right: `export const isPaid = (status: string): boolean => status === 'paid';
`
  },
  {
    rule: 'complexity',
    summary:
      'Keep the number of paths through a function at 10 or fewer. A function starts with one, and each `if`, `case`, loop, `&&`, `||` and ternary adds one. Use a lookup or split the function.',
    wrong: `export const shipsTo = (country: string): boolean => {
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
`,
    right: `const COUNTRIES = 'AT BE DE DK ES FI FR IT NL PT SE'.split(' ');

export const shipsTo = (country: string): boolean => {
  return COUNTRIES.includes(country);
};
`
  },
  {
    rule: 'max-depth',
    summary: 'Do not nest blocks such as `if` and `for` more than 4 deep. Move the inner part into its own function.',
    wrong: `export const unpaidIds = (regions: Region[]): string[] => {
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
`,
    right: `const unpaidIdsOf = (shop: Shop): string[] => {
  if (!shop.isOpen) return [];

  const unpaid = shop.orders.filter((order) => !order.isPaid);

  return unpaid.map((order) => order.id);
};

export const unpaidIds = (regions: Region[]): string[] => {
  const shops = regions.flatMap((region) => region.shops);

  return shops.flatMap(unpaidIdsOf);
};
`
  },
  {
    rule: 'max-lines-per-function',
    summary: 'Keep a function at 50 lines or fewer. Move parts of a longer one into functions with their own names.',
    wrong: `export function addRoutes(router: Router): void {
${CART_ROUTES}
${ORDER_ROUTES}
}
`,
    right: `export function addRoutes(router: Router): void {
  addCartRoutes(router);
  addOrderRoutes(router);
}

function addCartRoutes(router: Router): void {
${CART_ROUTES}
}

function addOrderRoutes(router: Router): void {
${ORDER_ROUTES}
}
`,
    note: 'Blank lines and comments do not count.'
  },
  {
    rule: 'max-params',
    summary: 'Give a function at most 4 parameters. Pass one object when it needs more values.',
    wrong: `export const addressOf = (
  name: string,
  street: string,
  zip: string,
  city: string,
  country: string
): string => [name, street, zip, city, country].join(', ');
`,
    right: `type Address = {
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
`
  },
  {
    rule: 'no-lonely-if',
    summary: 'Write `else if` when an `else` block holds nothing but an `if` statement.',
    wrong: `export const showStock = (label: HTMLElement, count: number): void => {
  if (count > 10) {
    label.textContent = 'In stock';
  } else {
    if (count > 0) {
      label.textContent = 'Almost sold out';
    }
  }
};
`,
    right: `export const showStock = (label: HTMLElement, count: number): void => {
  if (count > 10) {
    label.textContent = 'In stock';
  } else if (count > 0) {
    label.textContent = 'Almost sold out';
  }
};
`
  },
  {
    rule: 'grouped-accessor-pairs',
    summary: 'Write the getter and the setter of a property next to each other, the getter first.',
    wrong: `export class Cart {
  private items = 0;

  set count(value: number) {
    this.items = value;
  }

  get count(): number {
    return this.items;
  }
}
`,
    right: `export class Cart {
  private items = 0;

  get count(): number {
    return this.items;
  }

  set count(value: number) {
    this.items = value;
  }
}
`
  },
  {
    rule: 'class-methods-use-this',
    summary: 'Move a method that does not use `this` out of the class and make it a function.',
    wrong: `export class Cart {
  private total = 0;

  add(price: number): void {
    this.total += this.withTax(price);
  }

  withTax(price: number): number {
    return price * 1.2;
  }
}
`,
    right: `const withTax = (price: number): number => price * 1.2;

export class Cart {
  private total = 0;

  add(price: number): void {
    this.total += withTax(price);
  }
}
`
  },
  {
    rule: 'no-underscore-dangle',
    summary: 'Do not start or end a name with `_`. Mark a class member as `private` instead.',
    wrong: `export class Counter {
  private _count = 0;

  increase(): void {
    this._count += 1;
  }
}
`,
    right: `export class Counter {
  private count = 0;

  increase(): void {
    this.count += 1;
  }
}
`,
    note: 'For a class member the report is on the line that uses it, here `this._count`, not on its declaration.'
  },
  {
    rule: 'array-callback-return',
    summary:
      'Return a value on every path of a callback for `map()`, `filter()` and similar methods. A path without `return` gives `undefined`.',
    wrong: `export const priceLabels = (prices: number[]): (string | undefined)[] =>
  prices.map((price) => {
    if (price > 100) return 'high';
  });
`,
    right: `export const priceLabels = (prices: number[]): string[] =>
  prices.map((price) => {
    if (price > 100) return 'high';

    return 'normal';
  });
`
  },
  {
    rule: 'no-constructor-return',
    summary: 'Do not return a value from a constructor. `new` then gives that value instead of the new object.',
    wrong: `const defaultCart = { total: 0 };

export class Cart {
  total = 10;

  constructor() {
    return defaultCart;
  }
}
`,
    right: `export class Cart {
  total = 10;
}
`
  },
  {
    rule: 'no-eval',
    summary: 'Do not run text as code with `eval()`. Text from a user could then run anything.',
    wrong: `export const totalOf = (formula: string): unknown => eval(formula);
`,
    right: `export const totalOf = (prices: number[]): number => prices.reduce((sum, price) => sum + price, 0);
`
  },
  {
    rule: 'no-self-compare',
    summary: 'Do not compare a value with itself. It is usually a typing mistake. To find `NaN`, use `Number.isNaN()`.',
    wrong: `export const isSameOrder = (id: number, otherId: number): boolean => id === id;
`,
    right: `export const isSameOrder = (id: number, otherId: number): boolean => id === otherId;
`
  },
  {
    rule: 'no-unreachable-loop',
    summary: 'Do not write a loop that always stops in its first round. Check each item, or take the first one without a loop.',
    wrong: `export const hasPaidOrder = (states: string[]): boolean => {
  for (const state of states) {
    return state === 'paid';
  }

  return false;
};
`,
    right: `export const hasPaidOrder = (states: string[]): boolean => {
  for (const state of states) {
    if (state === 'paid') return true;
  }

  return false;
};
`,
    note: 'Wrong looks only at the first order.'
  },
  {
    rule: '@stylistic/max-len',
    summary: 'Keep a line at 135 characters or fewer. Split a longer one over several lines.',
    wrong: `export const isShippingFree = (total: number, country: string): boolean => ${LONG_CONDITION};
`,
    right: `const FREE_COUNTRIES = ['Germany', 'Austria', 'Switzerland', 'Luxembourg'];

export const isShippingFree = (total: number, country: string): boolean => {
  return total > 100 && FREE_COUNTRIES.includes(country);
};
`,
    note: 'Lines with comments may be longer.'
  },
  {
    rule: '@stylistic/padding-line-between-statements',
    summary:
      'Put a blank line after a group of variable declarations, between exports, and before `if`, `for`, `return`, `throw`, `switch`, `try`, `class` and `function`.',
    wrong: `export const TAX = 1.2;
export const priceOf = (net: number, isTaxFree: boolean): number => {
  const gross = net * TAX;
  if (isTaxFree) return net;
  return gross;
};
`,
    right: `export const TAX = 1.2;

export const priceOf = (net: number, isTaxFree: boolean): number => {
  const gross = net * TAX;

  if (isTaxFree) return net;

  return gross;
};
`
  },
  {
    rule: 'sort-imports',
    summary:
      'Sort the names inside the braces of an import: names that start with a capital letter first, then the others, each group from A to Z.',
    wrong: `import { map, filter, Subject } from 'rxjs';
`,
    right: `import { Subject, filter, map } from 'rxjs';
`,
    note: 'This rule does not check the order of the import lines themselves.'
  },
  {
    rule: 'max-lines',
    summary: 'Keep a file at 150 lines or fewer. Split a longer one by topic into several files.',
    wrong: {
      'texts.ts': `${CART_TEXTS}
${ORDER_TEXTS}`
    },
    right: {
      'cart-texts.ts': CART_TEXTS,
      'order-texts.ts': ORDER_TEXTS
    },
    note: 'Blank lines and comments do not count.'
  }
];
