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
    rule: 'local/barrel-layers',
    summary:
      'The layer rules also hold for a name that comes through a barrel: the file that declares it decides. Pass the value in as an input, or use the service in `feature/`.',
    wrong: {
      'src/orders/ui/order-total.ts': `import { orderTotal } from '../index';

export const label = \`Total: \${orderTotal([1, 2])}\`;
`,
      'src/orders/index.ts': `export { ORDER_LIMIT } from './common/order-limit';
export { orderTotal } from './domain-logic/order-total';
`,
      'src/orders/common/order-limit.ts': `export const ORDER_LIMIT = 10;
`,
      'src/orders/domain-logic/order-total.ts': `export const orderTotal = (prices: number[]): number => prices.reduce((sum, price) => sum + price, 0);
`
    },
    right: {
      'src/orders/ui/order-total.ts': `import { ORDER_LIMIT } from '../index';

export const label = (total: number): string => \`Total: \${total} of \${ORDER_LIMIT}\`;
`,
      'src/orders/index.ts': `export { ORDER_LIMIT } from './common/order-limit';
export { orderTotal } from './domain-logic/order-total';
`,
      'src/orders/common/order-limit.ts': `export const ORDER_LIMIT = 10;
`,
      'src/orders/domain-logic/order-total.ts': `export const orderTotal = (prices: number[]): number => prices.reduce((sum, price) => sum + price, 0);
`
    },
    note: 'Most useful for workspace packages: `boundaries/dependencies` sees only their `src/index.ts`, which is in no layer. The same goes for the API of a slice: `feature/` may not import a name from `../../users/api` that `data-access/` declares.'
  },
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
    note: 'A file outside the layer folders is not checked, and neither is a test file. Change the folders of a kind with the `kinds` option. With the option `filesWithoutLayer`, a file outside the layer folders is reported too, except the API of a feature slice, `api/index.ts`.'
  },
  {
    rule: 'local/layer-packages',
    summary:
      'Import app-wide services from npm only in the layers where they belong: `Router` and `TranslocoService` in `feature/` and `domain-logic/`, `ActivatedRoute`, `FastifyRequest` and `FastifyReply` in `feature/`, and the `Store` of NGXS in a `*.state.service.ts` file.',
    wrong: {
      'src/orders/ui/order-card.ts': `import { inject } from '@angular/core';
import { Router } from '@angular/router';

export const openOrder = async (): Promise<boolean> => {
  const router = inject(Router);

  return router.navigateByUrl('/orders/1');
};
`
    },
    right: {
      'src/orders/feature/order-page.ts': `import { inject } from '@angular/core';
import { Router } from '@angular/router';

export const openOrder = async (): Promise<boolean> => {
  const router = inject(Router);

  return router.navigateByUrl('/orders/1');
};
`
    },
    note: '`RouterLink`, `TranslocoPipe` and the other exports of these packages stay allowed. Tests are not checked. Change the list of a package with the `packages` option.'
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
    note: 'The root barrel of a project is always allowed: `src/index.ts` or `index.ts` in the project folder, or one that the `package.json` or a tsconfig `paths` alias names. So is the API of a feature slice, `api/index.ts`.'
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
      'Import from another feature slice only through its API, the file `api/index.ts` in the folder of the slice. Or move the shared code to a folder that is no slice, such as `common/`.',
    wrong: {
      'src/orders/feature/orders.ts': `import { isLongBook } from '../../books/domain-logic/is-long-book';

export const needsBox = (pages: number): boolean => isLongBook(pages);
`,
      'src/books/domain-logic/is-long-book.ts': `export const isLongBook = (pages: number): boolean => pages > 500;
`
    },
    right: {
      'src/orders/feature/orders.ts': `import { isLongBook } from '../../books/api';

export const needsBox = (pages: number): boolean => isLongBook(pages);
`,
      'src/books/api/index.ts': `export { isLongBook } from '../domain-logic/is-long-book';
`,
      'src/books/domain-logic/is-long-book.ts': `export const isLongBook = (pages: number): boolean => pages > 500;
`
    },
    note: 'A slice is a folder that holds a layer folder and stands beside another such folder in `src/`, `src/app/` or `src/lib/`. Its `api/` folder holds only `index.ts`, which re-exports names of its own slice, one by one and without `export *`. Slices that import each other in a circle are reported too. `src/lib/` has no API: there, only two slices that import each other are reported.'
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
      'src/domain-logic/orders.ts': `export const orderCount = (text: string): number => {
  const orders = text.split('\\n');

  return orders.length;
};
`,
      'src/data-access/orders.ts': `import { readFileSync } from 'node:fs';

export const readOrders = (): string => readFileSync('orders.txt', 'utf8');
`
    },
    note: 'In `feature/`, `domain-logic/`, `ui/` and `data-access/`, `env` from `node:process` is reported too: use it in a `*.schema.ts` or `config/` file.'
  }
];
