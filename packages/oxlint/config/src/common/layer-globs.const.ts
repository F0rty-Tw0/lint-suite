import { ANGULAR_TEST_FILES } from './file-globs.const.ts';

const LAYER = '**/src/**/{common,domain-logic,feature,ui,utils}/**';
const TEST_FOLDERS = 'test,tests,testing,e2e,__tests__,__mocks__';
const EXEMPT = `**/src/**/{config,configs,data-access,${TEST_FOLDERS}}/**`;

// oxlint has no `files` that must match two patterns, so these repeat the names of BROWSER_GLOBAL_FILES below a layer.
const HELPER = '{main,test-setup,setup-*,*.setup,*.util,*.utils}.ts';
const WORKER = '*.worker.{js,jsx,ts,tsx,cts,mts}';
const TEST_PROJECT = '**/{test,testing,e2e}';
const ANY_SOURCE = '*.{js,jsx,ts,tsx,cts,mts}';

export const PURE_LAYER_TS_FILES: string[] = [`${LAYER}/*.ts`];

/** Files of a layer that may call `fetch`, but not read browser globals. */
export const OUTSIDE_TS_FILES: string[] = [...ANGULAR_TEST_FILES, '**/src/**/{config,configs,data-access}/**/*.ts'];

/** Files of a layer that may read browser globals, but not call `fetch`. */
export const LAYER_BROWSER_FILES: string[] = [`${LAYER}/${HELPER}`, `${LAYER}/${WORKER}`, `${TEST_PROJECT}/${LAYER}/${ANY_SOURCE}`];

/** Files that may do both. */
export const UNRESTRICTED_FILES: string[] = [
  '**/*.{spec,test,e2e,stories,stub,mock}.*',
  '**/*.{e2e-spec,story}.{setup,util,utils}.ts',
  `${EXEMPT}/${HELPER}`,
  `${EXEMPT}/${WORKER}`,
  `${TEST_PROJECT}/${EXEMPT}/${ANY_SOURCE}`
];
