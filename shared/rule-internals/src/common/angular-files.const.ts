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

export const GUARD_FILES: string[] = [...FEATURE_FILES, '**/*.{spec,test,e2e,stories,stub,mock}.*', '**/{test,testing,e2e}/**'];
