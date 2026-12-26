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
      'Do not import a project with the tag `type:app` into another project. Move the shared code into a library. Spell the tags exactly: `type:libb` instead of `type:lib` is reported too.',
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
    note: 'A library may be used by every project, so the app can import the shared code from there too.'
  }
];
