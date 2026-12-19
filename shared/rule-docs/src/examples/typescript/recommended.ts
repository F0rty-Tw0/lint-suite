import type { RuleExample } from '../../common/rule-docs.type.ts';

export const TYPESCRIPT_RECOMMENDED_EXAMPLES: RuleExample[] = [
  {
    rule: '@typescript-eslint/ban-ts-comment',
    summary:
      'Do not hide type errors with `@ts-ignore` or `@ts-nocheck`. If you cannot fix the error, use `@ts-expect-error` and say why: it reports itself once the error is gone.',
    wrong: `// @ts-ignore
import { drawChart } from 'old-charts';
`,
    right: `// @ts-expect-error: old-charts has no types
import { drawChart } from 'old-charts';
`
  },
  {
    rule: '@typescript-eslint/no-array-constructor',
    summary: 'Write a list as `[a, b]`, not as `new Array(a, b)`.',
    wrong: `const sizes = new Array('S', 'M', 'L');
`,
    right: `const sizes = ['S', 'M', 'L'];
`,
    note: '`new Array(5)` with a single length, and `new Array<string>()` with a type, are allowed.'
  },
  {
    rule: '@typescript-eslint/no-duplicate-enum-values',
    summary:
      'Give every member of an `enum` its own value. Two members with the same value cannot be told apart.',
    wrong: `enum OrderStatus {
  open = 'open',
  paid = 'paid',
  shipped = 'paid'
}
`,
    right: `enum OrderStatus {
  open = 'open',
  paid = 'paid',
  shipped = 'shipped'
}
`,
    note: 'This preset also reports the `enum` itself, with `no-restricted-syntax`.'
  },
  {
    rule: '@typescript-eslint/no-empty-object-type',
    summary:
      'Do not use `{}` as a type: it accepts every value except `null` and `undefined`, also a number. Write `object` for any object, or `unknown` for any value.',
    wrong: `const saveSettings = (settings: {}): void => {
  localStorage.setItem('settings', JSON.stringify(settings));
};
`,
    right: `const saveSettings = (settings: object): void => {
  localStorage.setItem('settings', JSON.stringify(settings));
};
`
  },
  {
    rule: '@typescript-eslint/no-explicit-any',
    summary:
      'Do not use `any`: it turns off type checking for everything the value touches. Use the real type, or `unknown` and check the value before you use it.',
    wrong: `const isEmail = (value: any): boolean => value.includes('@');
`,
    right: `const isEmail = (value: unknown): boolean => {
  return typeof value === 'string' && value.includes('@');
};
`
  },
  {
    rule: '@typescript-eslint/no-extra-non-null-assertion',
    summary:
      'Do not write `!` twice, or in front of `?.`. The extra `!` does nothing.',
    wrong: `type Customer = { readonly name: string };

declare const customer: Customer | undefined;

const name = customer!?.name;
`,
    right: `type Customer = { readonly name: string };

declare const customer: Customer | undefined;

const name = customer?.name;
`
  },
  {
    rule: '@typescript-eslint/no-misused-new',
    summary:
      'Write a `class` when you want to create objects with `new`. A `constructor` in a type or interface is only a method with that name.',
    wrong: `type Cart = {
  readonly itemCount: number;
  constructor(itemCount: number): void;
};
`,
    right: `class Cart {
  public readonly itemCount: number;

  public constructor(itemCount: number) {
    this.itemCount = itemCount;
  }
}
`
  },
  {
    rule: '@typescript-eslint/no-namespace',
    summary:
      'Do not group code in a `namespace`. A file is already a module: export from it directly.',
    wrong: `export namespace Price {
  export const withTax = (price: number): number => price * 1.2;
}
`,
    right: `export const priceWithTax = (price: number): number => price * 1.2;
`
  },
  {
    rule: '@typescript-eslint/no-non-null-asserted-optional-chain',
    summary:
      'Do not write `!` after a `?.` chain. The chain can give `undefined`, so handle that case.',
    wrong: `type Customer = { readonly name: string };

declare const customer: Customer | undefined;

const name: string = customer?.name!;
`,
    right: `type Customer = { readonly name: string };

declare const customer: Customer | undefined;

const name: string = customer?.name ?? 'Guest';
`
  },
  {
    rule: '@typescript-eslint/no-require-imports',
    summary: 'Load modules with `import`, not with `require()`.',
    wrong: `const { join } = require('node:path');

const configPath = join('config', 'shop.json');
`,
    right: `import { join } from 'node:path';

const configPath = join('config', 'shop.json');
`
  },
  {
    rule: '@typescript-eslint/no-this-alias',
    summary:
      'Do not store `this` in a variable. Use an arrow function, which keeps the `this` of the code around it.',
    wrong: `class Clock {
  private seconds = 0;

  public start(): void {
    const self = this;

    setInterval(function () {
      self.seconds += 1;
    }, 1000);
  }
}
`,
    right: `class Clock {
  private seconds = 0;

  public start(): void {
    setInterval(() => {
      this.seconds += 1;
    }, 1000);
  }
}
`
  },
  {
    rule: '@typescript-eslint/no-unnecessary-type-constraint',
    summary:
      'Remove `extends unknown` and `extends any` from type parameters. Every type fits them, so they change nothing.',
    wrong: `const firstOf = <Item extends unknown>(items: Item[]): Item | undefined => items[0];
`,
    right: `const firstOf = <Item>(items: Item[]): Item | undefined => items[0];
`
  },
  {
    rule: '@typescript-eslint/no-unsafe-declaration-merging',
    summary:
      'Do not give a class and an interface the same name. TypeScript merges them and does not check that the class sets the members of the interface.',
    wrong: `interface Cart {
  readonly currency: string;
}

class Cart {
  public readonly items: string[] = [];
}
`,
    right: `class Cart {
  public readonly currency: string = 'EUR';
  public readonly items: string[] = [];
}
`,
    note: 'In Wrong, `new Cart().currency` is `undefined`, but its type says `string`.'
  },
  {
    rule: '@typescript-eslint/no-unsafe-function-type',
    summary:
      'Do not use the type `Function`: it accepts any arguments and returns `any`. Write the parameters and the return type.',
    wrong: `const onSave = (callback: Function): void => {
  callback('saved');
};
`,
    right: `const onSave = (callback: (message: string) => void): void => {
  callback('saved');
};
`
  },
  {
    rule: '@typescript-eslint/no-unused-expressions',
    summary:
      'Remove a statement that does nothing, or finish it. Often the `()` of a call or an assignment is missing.',
    wrong: `const closeDialog = (dialog: HTMLDialogElement): void => {
  dialog.close;
};
`,
    right: `const closeDialog = (dialog: HTMLDialogElement): void => {
  dialog.close();
};
`
  },
  {
    rule: '@typescript-eslint/no-unused-vars',
    summary:
      'Remove variables, imports, types and parameters that nothing uses.',
    wrong: `export const totalOf = (prices: number[]): number => {
  const count = prices.length;

  return prices.reduce((sum, price) => sum + price, 0);
};
`,
    right: `export const totalOf = (prices: number[]): number => {
  return prices.reduce((sum, price) => sum + price, 0);
};
`
  },
  {
    rule: '@typescript-eslint/no-wrapper-object-types',
    summary:
      'Write basic types in lowercase: `string`, `number`, `boolean`. `String`, `Number` and `Boolean` are the types of wrapper objects.',
    wrong: `const greet = (name: String): string => \`Hello \${name}\`;
`,
    right: `const greet = (name: string): string => \`Hello \${name}\`;
`
  },
  {
    rule: '@typescript-eslint/prefer-as-const',
    summary:
      'Write `as const` to keep the exact value as the type, instead of writing the value a second time.',
    wrong: `const sorting = { field: 'price', direction: 'asc' as 'asc' };
`,
    right: `const sorting = { field: 'price', direction: 'asc' as const };
`
  },
  {
    rule: '@typescript-eslint/prefer-namespace-keyword',
    summary:
      'Declare a global object of a script with `namespace`, not with the old keyword `module`.',
    wrong: {
      'analytics.d.ts': `declare module Analytics {
  function track(event: string): void;
}
`
    },
    right: {
      'analytics.d.ts': `declare namespace Analytics {
  function track(event: string): void;
}
`
    },
    note: "`declare module 'old-charts'`, with the name of a package in quotes, is allowed."
  },
  {
    rule: '@typescript-eslint/triple-slash-reference',
    summary:
      'Load other files and types with `import`, not with a `/// <reference>` comment.',
    wrong: `/// <reference path="./analytics.ts" />

track('checkout');
`,
    right: `import { track } from './analytics';

track('checkout');
`
  }
];
