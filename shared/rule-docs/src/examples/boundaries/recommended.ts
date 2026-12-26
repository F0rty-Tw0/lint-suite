import type { RuleExample } from '../../common/rule-docs.type.ts';

export const BOUNDARIES_RECOMMENDED_EXAMPLES: RuleExample[] = [
  {
    rule: 'boundaries/dependencies',
    summary:
      'Import only from the layers that your own layer may use. The layer of a file is its folder: `feature`, `ui`, `domain-logic`, `data-access`, `utils`, `common`, `config` or `test`.',
    wrong: {
      'ui/pager.ts': `import { PAGE_SIZE } from '../feature/order-list';

export const pageCount = (total: number): number => {
  return Math.ceil(total / PAGE_SIZE);
};
`,
      'feature/order-list.ts': `export const PAGE_SIZE = 20;
`
    },
    right: {
      'ui/pager.ts': `import { PAGE_SIZE } from '../common/paging.const';

export const pageCount = (total: number): number => {
  return Math.ceil(total / PAGE_SIZE);
};
`,
      'common/paging.const.ts': `export const PAGE_SIZE = 20;
`
    },
    note: 'A `ui` file may not import from `feature`, but every layer may import from `common`. The file linked above lists the allowed imports of each layer. Only tests, stubs, mocks and test setup may import from `test`, and an `index.ts` outside `test` may not export a stub, a mock or anything below `test`.'
  }
];
