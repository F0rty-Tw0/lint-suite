/** A folder that holds test code. Match it against a path below the workspace root: a checkout can lie below `test/` itself. */
export const TEST_FOLDER = /(^|\/)(tests?|testing|e2e|[^/]+-e2e|__tests__|__mocks__|fixtures|stubs|mocks)\//;

/** Globs for files that hold test code, by name or by folder. */
export const TEST_CODE_FILES: string[] = [
  '**/*.{spec,test,e2e,e2e-spec,bench,suite,stories,story,stub,mock}.*',
  '**/{test,tests,testing,e2e,*-e2e,__tests__,__mocks__,fixtures,stubs,mocks}/**'
];

/** A file that holds test code, by name or by folder. Match it against a path below the workspace root, as `TEST_FOLDER`. */
export const TEST_CODE_PATH =
  /(?:^|\/)(?:test|tests|testing|e2e|__tests__|__mocks__)\/|\.(?:spec|test|e2e|e2e-spec|stories|story|stub|mock)\.[^/]+$/;
