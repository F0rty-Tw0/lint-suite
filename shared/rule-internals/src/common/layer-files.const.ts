// Every folder is matched below `src/`: a project folder that is itself named `ui`, `testing` or `config` says nothing about
// its files, and a config in that project folder can't see the name.
export const PURE_LAYER_FILES: string[] = ['**/src/**/{common,domain-logic,feature,ui,utils}/**/*.{js,jsx,ts,tsx,cts,mts}'];

/** Without a lone `utils/` or `common/`, which a library without layers has too. */
export const LAYER_FILES: string[] = ['**/src/**/{data-access,domain-logic,feature,ui}/**/*.{js,jsx,ts,tsx,cts,mts}'];

const DATA_ACCESS_FOLDERS: string[] = ['**/src/**/data-access/**'];

export const TEST_FILES: string[] = [
  '**/*.{spec,test,e2e,e2e-spec,stories,story}.*',
  '**/*.{stub,mock}.*',
  '**/src/**/{test,tests,testing,e2e,__tests__,__mocks__}/**'
];

export const CONFIG_FOLDERS: string[] = ['**/src/**/{config,configs}/**'];

/** Files of a pure layer that may still talk to files and servers. */
export const OUTSIDE_FILES: string[] = [...CONFIG_FOLDERS, ...DATA_ACCESS_FOLDERS, ...TEST_FILES];

/** Files of a layer that may still read `process.env`. */
export const ENVIRONMENT_FILES: string[] = [...CONFIG_FOLDERS, ...TEST_FILES, '**/*.schema.ts', '**/*.config.*'];
