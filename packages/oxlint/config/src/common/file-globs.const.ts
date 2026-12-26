export const JS_FILES: string[] = ['**/*.js', '**/*.jsx', '**/*.cjs', '**/*.mjs'];

export const TS_FILES: string[] = ['**/*.ts', '**/*.tsx', '**/*.cts', '**/*.mts'];

export const BOUNDARIES_FILES: string[] = ['**/*.js', '**/*.jsx', '**/*.ts', '**/*.tsx', '**/*.cts', '**/*.mts'];

export const SPEC_FILES: string[] = ['**/*.spec.ts', '**/*.test.ts', '**/*.spec.js', '**/*.test.js', '**/*.e2e.ts', '**/*.e2e.js'];

export const ACTION_FILES: string[] = ['**/*.action.ts', '**/*.actions.ts'];

export const STATE_FILES: string[] = ['**/*.state.ts'];

export const STUB_FILES: string[] = ['**/*.stub.ts'];

export const STORIES_FILES: string[] = ['**/*.stories.ts'];

export const STORYBOOK_STORIES_FILES: string[] = ['**/*.stories.{ts,tsx,js,jsx,mjs,cjs}', '**/*.story.{ts,tsx,js,jsx,mjs,cjs}'];

export const STORYBOOK_MAIN_FILES: string[] = ['.storybook/main.{js,cjs,mjs,ts}'];

export const ANGULAR_FILES: string[] = ['**/*.ts'];

export const ANGULAR_SOURCE_FILES: string[] = ['**/src/**/*.ts'];

export const ROUTES_FILES: string[] = ['**/src/**/*.routes.ts'];

export const ANGULAR_TEST_FILES: string[] = [
  '**/*.{spec,test,e2e,e2e-spec,stories,story,stub,mock}.ts',
  '**/*.{spec,test,e2e,e2e-spec,stories,story,stub,mock}.*.ts',
  '**/src/**/{test,tests,testing,e2e,__tests__,__mocks__}/**/*.ts'
];

export const VITEST_FILES: string[] = ['**/*.spec.ts', '**/*.spec.js', '**/*.test.ts', '**/*.test.js'];

export const E2E_FILES: string[] = ['**/*.e2e.ts', '**/*.e2e.js'];
