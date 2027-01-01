/** Where a page points for options that are too long to print. */
export const LONG_OPTION_SOURCES = {
  angular: {
    'no-restricted-globals': 'shared/rule-internals/src/common/angular-restrictions.const.ts',
    'no-restricted-imports': 'packages/lint-suite/src/lib/angular-barrels.ts'
  },
  base: {
    '@stylistic/padding-line-between-statements': 'packages/lint-suite/src/lib/base-practices.ts'
  },
  boundaries: {
    '@typescript-eslint/no-restricted-imports': 'packages/lint-suite/src/lib/layer-restrictions.const.ts',
    'boundaries/dependencies': 'shared/rule-internals/src/common/boundaries.const.ts',
    'local/barrel-layers': 'shared/rule-internals/src/common/boundaries.const.ts',
    'modular-boundaries/modular-boundaries': 'shared/rule-internals/src/common/project-constraints.const.ts'
  },
  stylelint: {
    'order/properties-order': 'packages/lint-suite/src/stylelint.ts'
  },
  typescript: {
    '@typescript-eslint/naming-convention': 'packages/lint-suite/src/lib/typescript-consistency.ts',
    'import-x/order': 'packages/lint-suite/src/lib/typescript-imports.ts'
  }
};
