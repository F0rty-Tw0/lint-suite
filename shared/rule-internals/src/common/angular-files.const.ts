export const TEST_FILES: string[] = ['**/*.{spec,test,e2e}.ts'];

/**
 * Files that never run on a server, or run before Angular can inject anything. The rule `util-purity` of the `typescript`
 * preset reports the same globals in `*.util.ts` files.
 */
export const BROWSER_GLOBAL_FILES: string[] = [
  '**/*.{spec,test,e2e,stories,stub,mock,worker}.*',
  '**/{test,testing,e2e,.storybook}/**',
  '**/{test-setup,setup-*,*.setup}.ts',
  '**/main.ts',
  '**/*.{util,utils}.ts'
];

/** `feature-*` is the folder name that Nx gives a feature library. */
export const FEATURE_FILES: string[] = ['**/{feature,feature-*}/**/*.ts'];

/**
 * Files whose own path shows that they lie outside `feature/`. A pattern sees only the path below the config file, so it
 * can't tell that a whole library, such as `libs/feature/orders`, lies in there.
 */
export const OUTSIDE_FEATURE_FILES: string[] = ['**/src/app/**/*.ts', '**/src/**/{common,data-access,domain-logic,ui,utils}/**/*.ts'];

/** Files that may hold a route guard or resolver. */
export const GUARD_FILES: string[] = [...FEATURE_FILES, '**/*.{spec,test,e2e,stories,stub,mock}.*', '**/{test,testing,e2e}/**'];
