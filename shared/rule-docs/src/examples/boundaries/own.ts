import type { RuleExample } from '../../common/rule-docs.type.ts';

const WORKSPACE = `packages:
  - 'apps/*'
  - 'libs/*'
`;

const WEB_PACKAGE = `{
  "name": "@shop/web",
  "tags": ["type:app"]
}
`;

export const BOUNDARIES_OWN_EXAMPLES: RuleExample[] = [
  {
    rule: 'local/file-kind-placement',
    summary:
      'Put a file in the layer folder of its kind. The kind is the part of the name before `.ts`: a `.guard.ts` file belongs in `feature/`, a `.api.ts` file in `data-access/`, a `.util.ts` file in `utils/`.',
    wrong: {
      'orders/data-access/order.guard.ts': `export const canOpenOrder = (): boolean => true;
`
    },
    right: {
      'orders/feature/order.guard.ts': `export const canOpenOrder = (): boolean => true;
`
    },
    note: 'A file outside the layer folders is not checked, and neither is a test file. Change the folders of a kind with the `kinds` option.'
  },
  {
    rule: 'meaningful-barrel/meaningful-barrel',
    summary:
      'Keep a barrel only when it hides something: it gathers two or more files and names what it exports. Otherwise delete it and import the files directly.',
    wrong: {
      'src/orders/index.ts': `export { total } from './total';
`,
      'src/orders/total.ts': `export const total = (prices: number[]): number => prices.reduce((sum, price) => sum + price, 0);
`
    },
    right: {
      'src/orders/index.ts': `export { tax } from './tax';
export { total } from './total';
`,
      'src/orders/tax.ts': `export const tax = (price: number): number => price * 0.2;
`,
      'src/orders/total.ts': `export const total = (prices: number[]): number => prices.reduce((sum, price) => sum + price, 0);
`
    },
    note: 'The root barrel of a project is always allowed: `src/index.ts` or `index.ts` in the project folder, or one that the `package.json` or a tsconfig `paths` alias names.'
  },
  {
    rule: 'modular-boundaries/dependency-checks',
    summary:
      'Keep the dependencies in the `package.json` of a project in step with its code: add packages it imports, remove packages it does not use, and match the installed versions and the pnpm catalogs.',
    wrong: {
      'libs/dates/package.json': `{
  "name": "@shop/dates",
  "dependencies": {}
}
`,
      'libs/dates/src/index.ts': `import { format } from 'date-fns';

export const orderDate = (date: Date): string => format(date, 'PP');
`,
      'pnpm-workspace.yaml': WORKSPACE
    },
    right: {
      'libs/dates/package.json': `{
  "name": "@shop/dates",
  "dependencies": {
    "date-fns": "^4.1.0"
  }
}
`,
      'libs/dates/src/index.ts': `import { format } from 'date-fns';

export const orderDate = (date: Date): string => format(date, 'PP');
`,
      'pnpm-workspace.yaml': WORKSPACE
    }
  },
  {
    rule: 'modular-boundaries/modular-boundaries',
    summary:
      'Import only projects that the tags allow: `type:app` is imported by nobody, `layer:frontend` and `layer:backend` meet only in `layer:shared`. Spell the tags exactly: `type:libb` instead of `type:lib` is reported too.',
    wrong: {
      'libs/ui/src/header.ts': `import { SHOP_NAME } from '@shop/web';

export const header = \`Welcome to \${SHOP_NAME}\`;
`,
      'libs/ui/package.json': `{
  "name": "@shop/ui",
  "tags": ["type:lib"],
  "dependencies": {
    "@shop/web": "workspace:*"
  }
}
`,
      'apps/web/package.json': WEB_PACKAGE,
      'apps/web/src/index.ts': `export const SHOP_NAME = 'Corner Shop';
`,
      'pnpm-workspace.yaml': WORKSPACE
    },
    right: {
      'libs/ui/src/header.ts': `import { SHOP_NAME } from './shop-name';

export const header = \`Welcome to \${SHOP_NAME}\`;
`,
      'libs/ui/src/shop-name.ts': `export const SHOP_NAME = 'Corner Shop';
`,
      'libs/ui/package.json': `{
  "name": "@shop/ui",
  "tags": ["type:lib"]
}
`,
      'apps/web/package.json': WEB_PACKAGE,
      'pnpm-workspace.yaml': WORKSPACE
    },
    note: 'Move shared code into a library. A project without tags may import everything.'
  },
  {
    rule: 'no-cross-slice-import/no-cross-slice-import',
    summary:
      'Do not import from one feature slice into another. Move the shared code to a folder that is no slice, such as `common/`.',
    wrong: {
      'src/orders/feature/orders.ts': `import { BOOK_LIMIT } from '../../books/feature/books';

export const orderLimit = BOOK_LIMIT;
`,
      'src/books/feature/books.ts': `export const BOOK_LIMIT = 10;
`
    },
    right: {
      'src/orders/feature/orders.ts': `import { BOOK_LIMIT } from '../../common/limits';

export const orderLimit = BOOK_LIMIT;
`,
      'src/books/feature/books.ts': `export { BOOK_LIMIT } from '../../common/limits';
`,
      'src/common/limits.ts': `export const BOOK_LIMIT = 10;
`
    },
    note: 'A slice is a folder that holds a layer folder and stands beside another such folder in `src/` or `src/app/`.'
  },
  {
    rule: '@typescript-eslint/no-restricted-imports',
    summary: 'Read files, databases and servers only in `data-access/`, and pass the result to the other layers.',
    wrong: {
      'src/domain-logic/orders.ts': `import { readFileSync } from 'node:fs';

export const orderCount = (): number => readFileSync('orders.txt', 'utf8').split('\\n').length;
`
    },
    right: {
      'src/domain-logic/orders.ts': `export const orderCount = (text: string): number => text.split('\\n').length;
`,
      'src/data-access/orders.ts': `import { readFileSync } from 'node:fs';

export const readOrders = (): string => readFileSync('orders.txt', 'utf8');
`
    },
    note: 'In `feature/`, `domain-logic/`, `ui/` and `data-access/`, `env` from `node:process` is reported too: use it in a `*.schema.ts` or `config/` file.'
  }
];
