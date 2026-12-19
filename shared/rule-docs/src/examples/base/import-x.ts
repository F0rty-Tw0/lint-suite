import type { RuleExample } from '../../common/rule-docs.type.ts';

const PRICE_FILE = `export const formatPrice = (price) => \`\${price} EUR\`;
`;

const PRICE_DEFAULT_FILE = `${PRICE_FILE}
const formats = { formatPrice };

export default formats;
`;

export const BASE_IMPORT_X_EXAMPLES: RuleExample[] = [
  {
    rule: 'import-x/no-unresolved',
    summary:
      'Import only files and packages that exist. Check the path for typos, or install the missing package.',
    wrong: {
      'cart.js': `import { formatPrice } from './prices';

export const total = formatPrice(20);
`,
      'price.js': PRICE_FILE
    },
    right: {
      'cart.js': `import { formatPrice } from './price';

export const total = formatPrice(20);
`,
      'price.js': PRICE_FILE
    }
  },
  {
    rule: 'import-x/named',
    summary:
      'Import only names that the other file exports. Check the name for typos, or add the missing export.',
    wrong: {
      'cart.js': `import { formatPrise } from './price';

export const total = formatPrise(20);
`,
      'price.js': PRICE_FILE
    },
    right: {
      'cart.js': `import { formatPrice } from './price';

export const total = formatPrice(20);
`,
      'price.js': PRICE_FILE
    }
  },
  {
    rule: 'import-x/namespace',
    summary:
      'After `import * as name`, use only members that the other file exports.',
    wrong: {
      'cart.js': `import * as price from './price';

export const total = price.formatPrise(20);
`,
      'price.js': PRICE_FILE
    },
    right: {
      'cart.js': `import * as price from './price';

export const total = price.formatPrice(20);
`,
      'price.js': PRICE_FILE
    }
  },
  {
    rule: 'import-x/default',
    summary:
      'Import without braces only from a file that has an `export default`. Put braces around the name of any other export.',
    wrong: {
      'cart.js': `import formatPrice from './price';

export const total = formatPrice(20);
`,
      'price.js': PRICE_FILE
    },
    right: {
      'cart.js': `import { formatPrice } from './price';

export const total = formatPrice(20);
`,
      'price.js': PRICE_FILE
    }
  },
  {
    rule: 'import-x/export',
    summary:
      'Export each name only once from a file. When two files export the same name, give one of them a new name.',
    wrong: {
      'index.js': `export * from './cart';

export * from './order';
`,
      'cart.js': `export const total = 20;
`,
      'order.js': `export const total = 35;
`
    },
    right: {
      'index.js': `export * from './cart';

export * from './order';
`,
      'cart.js': `export const cartTotal = 20;
`,
      'order.js': `export const orderTotal = 35;
`
    }
  },
  {
    rule: 'import-x/no-named-as-default',
    summary:
      'Do not give a default import the name of another export of the same file. Add braces to get that export, or choose another name for the default one.',
    wrong: {
      'cart.js': `import formatPrice from './price';

export const total = formatPrice(20);
`,
      'price.js': PRICE_DEFAULT_FILE
    },
    right: {
      'cart.js': `import { formatPrice } from './price';

export const total = formatPrice(20);
`,
      'price.js': PRICE_DEFAULT_FILE
    }
  },
  {
    rule: 'import-x/no-named-as-default-member',
    summary:
      'When a file exports a name directly, import that name with braces instead of reading it from the default export.',
    wrong: {
      'cart.js': `import formats from './price';

export const total = formats.formatPrice(20);
`,
      'price.js': PRICE_DEFAULT_FILE
    },
    right: {
      'cart.js': `import { formatPrice } from './price';

export const total = formatPrice(20);
`,
      'price.js': PRICE_DEFAULT_FILE
    }
  },
  {
    rule: 'import-x/no-duplicates',
    summary: 'Import everything you need from one file in a single statement.',
    wrong: {
      'cart.js': `import { formatPrice } from './price';
import { TAX } from './price';

export const total = formatPrice(20 * TAX);
`,
      'price.js': `export const TAX = 1.2;

${PRICE_FILE}`
    },
    right: {
      'cart.js': `import { TAX, formatPrice } from './price';

export const total = formatPrice(20 * TAX);
`,
      'price.js': `export const TAX = 1.2;

${PRICE_FILE}`
    }
  },
  {
    rule: 'import-x/no-self-import',
    summary:
      'Do not import a file into itself. Use the name directly, it is already there.',
    wrong: {
      'price.js': `import * as prices from './price';

export const TAX = 1.2;

export const withTax = (price) => price * prices.TAX;
`
    },
    right: {
      'price.js': `export const TAX = 1.2;

export const withTax = (price) => price * TAX;
`
    }
  }
];
