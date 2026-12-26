// Anchored below `src/`: a project folder that is itself named `ui` or `common` is no layer.
export const PURE_LAYER_FILES: string[] = ['**/src/**/{common,domain-logic,feature,ui,utils}/**/*.{js,jsx,ts,tsx,cts,mts}'];

export const LAYER_FILES: string[] = [...PURE_LAYER_FILES, '**/src/**/data-access/**/*.{js,jsx,ts,tsx,cts,mts}'];

export const TEST_FILES: string[] = [
  '**/*.{spec,test,e2e,e2e-spec,stories,story}.*',
  '**/*.{stub,mock}.*',
  '**/{test,tests,testing,e2e,__tests__,__mocks__}/**'
];

export const CONFIG_FOLDERS: string[] = ['**/{config,configs}/**'];
