import type { RuleExample } from '../../common/rule-docs.type.ts';

const FORMAT_PRICE = `export const formatPrice = (price: number): string => price.toFixed(2);
`;

export const TYPESCRIPT_IMPORT_X_EXAMPLES: RuleExample[] = [
  {
    rule: 'import-x/order',
    summary:
      'Sort imports into groups with a blank line between them: Angular, NestJS, Node.js, other packages, your own aliases such as `@shared/…`, then relative files. Inside a group, sort them by path.',
    wrong: `import { formatPrice } from './format-price';
import { map } from 'rxjs';
import { Injectable } from '@angular/core';
`,
    right: `import { Injectable } from '@angular/core';

import { map } from 'rxjs';

import { formatPrice } from './format-price';
`
  },
  {
    rule: 'import-x/no-useless-path-segments',
    summary: 'Write the shortest relative path to a file. Do not leave a folder and enter it again.',
    wrong: {
      'orders/receipt.ts': `import { formatPrice } from '../orders/format-price';

export const receipt = \`Total: \${formatPrice(12.5)}\`;
`,
      'orders/format-price.ts': FORMAT_PRICE
    },
    right: {
      'orders/receipt.ts': `import { formatPrice } from './format-price';

export const receipt = \`Total: \${formatPrice(12.5)}\`;
`,
      'orders/format-price.ts': FORMAT_PRICE
    }
  },
  {
    rule: 'import-x/newline-after-import',
    summary: 'Leave a blank line between the last import and the code.',
    wrong: `import { of } from 'rxjs';
const sizes$ = of('S', 'M', 'L');
`,
    right: `import { of } from 'rxjs';

const sizes$ = of('S', 'M', 'L');
`
  },
  {
    rule: 'import-x/first',
    summary: 'Put all imports at the top of the file. They run before the other code anyway, wherever they stand.',
    wrong: `import { map } from 'rxjs';

const PAGE_SIZE = 20;

import { formatPrice } from './format-price';
`,
    right: `import { map } from 'rxjs';

import { formatPrice } from './format-price';

const PAGE_SIZE = 20;
`
  },
  {
    rule: 'import-x/no-mutable-exports',
    summary:
      'Do not export a `let` or `var`: its value can change while other files use it. Export a `const`, or a function that returns the current value.',
    wrong: `export let taxRate = 0.2;

export const setTaxRate = (rate: number): void => {
  taxRate = rate;
};
`,
    right: `let taxRate = 0.2;

export const getTaxRate = (): number => taxRate;

export const setTaxRate = (rate: number): void => {
  taxRate = rate;
};
`
  },
  {
    rule: 'import-x/no-self-package-import',
    summary: 'Inside a package, import its files by relative path, not by the name of the package.',
    wrong: {
      'dialog.ts': `import { buttonLabel } from '@shop/ui';

export const dialogLabel = \`\${buttonLabel} and close\`;
`,
      'index.ts': `export { buttonLabel } from './button';
`,
      'button.ts': `export const buttonLabel = 'Save';
`,
      'package.json': `{
  "name": "@shop/ui",
  "type": "module",
  "exports": "./index.ts"
}
`
    },
    right: {
      'dialog.ts': `import { buttonLabel } from './button';

export const dialogLabel = \`\${buttonLabel} and close\`;
`,
      'index.ts': `export { buttonLabel } from './button';
`,
      'button.ts': `export const buttonLabel = 'Save';
`,
      'package.json': `{
  "name": "@shop/ui",
  "type": "module",
  "exports": "./index.ts"
}
`
    },
    note: 'The rule needs an `exports` field in the `package.json`. It does not check a name that only exists in the `paths` of a `tsconfig.json`.'
  },
  {
    rule: 'import-x/no-cycle',
    summary:
      'Do not let two files import each other, directly or through one more file. Move the code that both need into a file of its own.',
    wrong: {
      'order.ts': `import { formatPrice } from './format-price';

export const CURRENCY = 'EUR';

export const orderLabel = (total: number): string => \`Total: \${formatPrice(total)}\`;
`,
      'format-price.ts': `import { CURRENCY } from './order';

export const formatPrice = (price: number): string => \`\${price} \${CURRENCY}\`;
`
    },
    right: {
      'order.ts': `import { formatPrice } from './format-price';

export const orderLabel = (total: number): string => \`Total: \${formatPrice(total)}\`;
`,
      'format-price.ts': `import { CURRENCY } from './currency';

export const formatPrice = (price: number): string => \`\${price} \${CURRENCY}\`;
`,
      'currency.ts': `export const CURRENCY = 'EUR';
`
    },
    note: 'Imports of types only, with `import type`, do not count.'
  },
  {
    rule: 'import-x/consistent-type-specifier-style',
    summary: 'Import types in a separate `import type` statement. Do not write `type` in front of single names.',
    wrong: `import { type Observable, map } from 'rxjs';
`,
    right: `import type { Observable } from 'rxjs';
import { map } from 'rxjs';
`
  },
  {
    rule: 'import-x/no-anonymous-default-export',
    summary: 'Give a default export a name, so that searches and error messages can show it.',
    wrong: `export default (price: number): string => price.toFixed(2);
`,
    right: `const formatPrice = (price: number): string => price.toFixed(2);

export default formatPrice;
`
  }
];
