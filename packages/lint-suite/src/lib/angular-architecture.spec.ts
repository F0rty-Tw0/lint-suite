import {
  DEV_MODE_RESTRICTIONS,
  ROUTE_FUNCTION_RESTRICTION
} from '@lint-suite/rule-internals/common/angular-app-restrictions.const.ts';
import { ANGULAR_RESTRICTIONS } from '@lint-suite/rule-internals/common/angular-restrictions.const.ts';
import { ACTION_RESTRICTIONS } from '@lint-suite/rule-internals/common/restricted-syntax.const.ts';
import { VITEST_RESTRICTIONS } from '@lint-suite/rule-internals/common/vitest-restrictions.const.ts';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

import { recommended } from '../eslint.ts';
import { angularArchitecture } from './angular-architecture.ts';
import { angular } from './angular.ts';
import { PROCESS_ENV } from './layer-restrictions.const.ts';
import { TYPESCRIPT_FILES } from './test/common/typescript-files.const.ts';
import { calculatedConfig } from './test/utils/calculated-config.spec.util.ts';
import { reportedRuleIds } from './test/utils/reported-rule-ids.spec.util.ts';
import { ruleIdsPerFolder } from './test/utils/rule-ids-per-folder.spec.util.ts';
import { vitest } from './vitest.ts';

const SYNTAX_ID = 'no-restricted-syntax';
const BARREL_ID = 'no-restricted-imports';
const ENV_ID = 'no-restricted-properties';

const folderConfig = [TYPESCRIPT_FILES, ...angularArchitecture];

const eslint = new ESLint({ overrideConfigFile: true, overrideConfig: folderConfig });

const presetEslint = new ESLint({ overrideConfigFile: true, overrideConfig: [...recommended, ...angular, ...vitest] });

const presetRule = async (filePath: string, ruleId: string): Promise<unknown> => {
  const config = await calculatedConfig(presetEslint, filePath);

  return config.rules?.[ruleId];
};

const ROUTES_IMPORT = "import { Routes } from '@angular/router';\n";
const ROUTE_IMPORT = "import type { Route } from '@angular/router';\n";
const TABLE = 'export const routes: Routes = [];\n';

const ROUTE_FUNCTIONS = [
  `${ROUTES_IMPORT}${TABLE}function load(): void {}`,
  `${ROUTES_IMPORT}${TABLE}export function load(): void {}`,
  `${ROUTES_IMPORT}${TABLE}export default function load(): void {}`,
  `${ROUTES_IMPORT}${TABLE}const load = (): void => {};`,
  `${ROUTES_IMPORT}${TABLE}export const load = async (): Promise<void> => {};`,
  `${ROUTES_IMPORT}${TABLE}const load = function (): void {};`,
  `${ROUTE_IMPORT}export const routes: Route[] = [];\nconst load = (): void => {};`,
  `${ROUTE_IMPORT}export const routes: Array<Route> = [];\nconst load = (): void => {};`,
  `${ROUTES_IMPORT}${TABLE}const count = (table: Routes): number => table.length;`,
  `${ROUTES_IMPORT}export const createRoutes = (path: string): Routes => [{ path }];\nconst load = (): void => {};`
];

const ROUTE_TABLES = [
  `${ROUTES_IMPORT}export const routes: Routes = [{ path: '', loadComponent: () => import('./page') }];`,
  `${ROUTES_IMPORT}export const routes: Routes = [{ path: '', canMatch: [(): boolean => true] }];`,
  `${ROUTE_IMPORT}export const withTitle = (route: Route): Route => route;`,
  `${ROUTES_IMPORT}export const createRoutes = (path: string): Routes => [{ path }];`,
  `${ROUTES_IMPORT}export function createRoutes(path: string): Routes { return [{ path }]; }`,
  `${ROUTE_IMPORT}export const createRoutes = (path: string): Route[] => [{ path }];`,
  `${ROUTE_IMPORT}export const createRoutes = (path: string): Array<Route> => [{ path }];`,
  "import type { Router } from 'express';\nexport const addRoutes = (router: Router): void => {};",
  'export function addRoutes(): void {}'
];

const NGXS_IMPORT = "import { provideStore } from '@ngxs/store';\n";
const DEVTOOLS_IMPORT = "import { withNgxsReduxDevtoolsPlugin } from '@ngxs/devtools-plugin';\n";

const FIXED_DEV_MODES = [
  `${NGXS_IMPORT}provideStore([], { developmentMode: true });`,
  `${NGXS_IMPORT}provideStore([], { developmentMode: !environment.production });`,
  `${NGXS_IMPORT}provideStore([], { developmentMode: !false });`,
  `${NGXS_IMPORT}provideStore([], { developmentMode: process.env.NODE_ENV !== 'production' });`,
  `${NGXS_IMPORT}provideStore([], { developmentMode: import.meta.env.DEV });`,
  `${NGXS_IMPORT}const isDev = isDevMode();\nprovideStore([], { developmentMode: true });`,
  `${DEVTOOLS_IMPORT}withNgxsReduxDevtoolsPlugin({ disabled: false });`,
  `${DEVTOOLS_IMPORT}withNgxsReduxDevtoolsPlugin({ disabled: environment.production });`
];

const ASKED_DEV_MODES = [
  `${NGXS_IMPORT}provideStore([], { developmentMode: isDevMode() });`,
  `${NGXS_IMPORT}const isDev = isDevMode();\nprovideStore([], { developmentMode: isDev });`,
  `${NGXS_IMPORT}const isProd = !isDevMode();\nprovideStore([], { developmentMode: !isProd });`,
  `${NGXS_IMPORT}provideStore([], { developmentMode: core.isDevMode() });`,
  `${NGXS_IMPORT}import { isDevMode as isDev } from '@angular/core';\nprovideStore([], { developmentMode: isDev() });`,
  `${NGXS_IMPORT}const settings = { isDev: isDevMode() };\nprovideStore([], { developmentMode: settings.isDev });`,
  `${NGXS_IMPORT}class Store { isDev = isDevMode(); options = { developmentMode: this.isDev }; }`,
  `${NGXS_IMPORT}import { isDev } from './dev-mode';\nprovideStore([], { developmentMode: isDev });`,
  `${NGXS_IMPORT}const { developmentMode } = options;`,
  `${NGXS_IMPORT}const field = { disabled: true };`,
  `${DEVTOOLS_IMPORT}withNgxsReduxDevtoolsPlugin({ disabled: !isDevMode() });`,
  `${DEVTOOLS_IMPORT}const isDev = isDevMode();\nwithNgxsReduxDevtoolsPlugin({ disabled: !isDev });`,
  `${DEVTOOLS_IMPORT}withNgxsReduxDevtoolsPlugin({ name: 'shop', trace: true });`,
  'const options = { developmentMode: true };'
];

const START_BARRELS: [string, string][] = [
  ['./feature', 'src/app/app.routes.ts'],
  ['./feature/index', 'src/app/app.routes.ts'],
  ['./feature/index.ts', 'src/app/app.routes.ts'],
  ['../feature', 'src/app/shell/shell.ts'],
  ['../../feature', 'src/app/ui/table/table.ts'],
  ['.', 'src/app/app.config.ts'],
  ['./index', 'src/app/app.config.ts'],
  ['..', 'src/app/shell/shell.ts'],
  ['../index', 'src/app/feature/home.ts'],
  ['../..', 'src/app/feature/orders/orders.ts'],
  ['../../../feature', 'src/app/orders/ui/table/table.ts'],
  ['../..', 'src/app/ui/table/table.ts'],
  ['.', 'src/app/feature/home.ts'],
  ['..', 'src/app/feature/orders/orders.ts'],
  ['../..', 'src/app/feature/orders/ui/table.ts'],
  ['../../..', 'src/app/feature/orders/ui/table.ts'],
  ['../../../index.ts', 'src/app/feature/orders/ui/table.ts'],
  ['../feature', 'apps/shop/src/app/shell/shell.ts']
];

const OTHER_BARRELS: [string, string][] = [
  ['./ui', 'src/app/app.config.ts'],
  ['../common', 'src/app/shell/shell.ts'],
  ['.', 'src/app/ui/table/table.ts'],
  ['..', 'src/app/ui/table/table.ts'],
  ['../feature/orders/orders', 'src/app/shell/shell.ts'],
  ['../feature-flags', 'src/app/shell/shell.ts'],
  ['..', 'src/app/app.config.ts'],
  ['../..', 'src/app/shell/shell.ts'],
  ['.', 'src/app/feature/orders/orders.ts'],
  ['..', 'src/app/feature/orders/ui/table.ts'],
  ['./feature', 'src/app/feature/orders/orders.ts'],
  ['./feature', 'src/app/orders/orders.ts'],
  ['../feature', 'src/app/orders/ui/table.ts'],
  ['./feature', 'src/app/index.ts'],
  ['../feature', 'src/app/shell/shell.spec.ts'],
  ['..', 'src/app/test/render.ts'],
  ['./feature', 'src/main.ts'],
  ['..', 'src/lib/table.ts']
];

describe('angular, route tables', () => {
  it.each(ROUTE_FUNCTIONS)('reports a function beside the table: %s', async (code) => {
    const ruleIds = await reportedRuleIds(eslint, code, 'src/app/app.routes.ts');

    expect(ruleIds).toStrictEqual([SYNTAX_ID]);
  });

  it.each(ROUTE_TABLES)('accepts %s', async (code) => {
    const ruleIds = await reportedRuleIds(eslint, code, 'src/app/app.routes.ts');

    expect(ruleIds).toStrictEqual([]);
  });

  it('accepts a function in another file', async () => {
    const code = `${ROUTES_IMPORT}${TABLE}const load = (): void => {};`;
    const ruleIds = await reportedRuleIds(eslint, code, 'src/app/app.config.ts');

    expect(ruleIds).toStrictEqual([]);
  });
});

describe('angular, development mode', () => {
  it.each(FIXED_DEV_MODES)('reports %s', async (code) => {
    const ruleIds = await reportedRuleIds(eslint, code, 'src/main.ts');

    expect(ruleIds).toStrictEqual([SYNTAX_ID]);
  });

  it.each(ASKED_DEV_MODES)('accepts %s', async (code) => {
    const ruleIds = await reportedRuleIds(eslint, code, 'src/app/app.config.ts');

    expect(ruleIds).toStrictEqual([]);
  });

  it.each(['src/app/orders.spec.ts', 'src/app/orders.stories.ts', 'src/test/store.ts'])(
    'accepts a constant in %s',
    async (filePath) => {
      const code = `${NGXS_IMPORT}provideStore([], { developmentMode: true });`;
      const ruleIds = await reportedRuleIds(eslint, code, filePath);

      expect(ruleIds).toStrictEqual([]);
    }
  );
});

describe('angular, barrels in the start bundle', () => {
  it.each(START_BARRELS)('reports %s in %s', async (source, filePath) => {
    const ruleIds = await reportedRuleIds(eslint, `import { page } from '${source}';`, filePath);

    expect(ruleIds).toStrictEqual([BARREL_ID]);
  });

  it.each(OTHER_BARRELS)('accepts %s in %s', async (source, filePath) => {
    const ruleIds = await reportedRuleIds(eslint, `import { page } from '${source}';`, filePath);

    expect(ruleIds).toStrictEqual([]);
  });

  it.each(["import type { Page } from './feature';", "const page = import('./feature');"])(
    'accepts %s, which adds nothing to the start bundle',
    async (code) => {
      const ruleIds = await reportedRuleIds(eslint, code, 'src/app/app.config.ts');

      expect(ruleIds).toStrictEqual([]);
    }
  );
});

describe('angular, process.env', () => {
  it.each(['src/app/app.config.ts', 'src/app/orders/orders.ts'])('reports it in %s', async (filePath) => {
    const ruleIds = await reportedRuleIds(eslint, 'export const key = process.env.KEY;', filePath);

    expect(ruleIds).toStrictEqual([ENV_ID]);
  });

  it.each(['src/server.ts', 'src/app/env.schema.ts', 'src/app/config/env.ts', 'src/app/app.spec.ts'])(
    'accepts it in %s',
    async (filePath) => {
      const ruleIds = await reportedRuleIds(eslint, 'export const key = process.env.KEY;', filePath);

      expect(ruleIds).toStrictEqual([]);
    }
  );
});

describe('angular, folder of the config', () => {
  const code = `${NGXS_IMPORT}provideStore([], { developmentMode: true });\nexport const key = process.env.KEY;`;

  it.each(['testing', 'config'])('reports the same in a project named %s from the root and from the project', async (project) => {
    const [fromRoot, fromProject] = await ruleIdsPerFolder(folderConfig, code, `libs/${project}`, 'src/app/app.config.ts');

    expect([fromRoot, fromProject]).toStrictEqual([
      [SYNTAX_ID, ENV_ID],
      [SYNTAX_ID, ENV_ID]
    ]);
  });
});

describe('recommended with angular', () => {
  it.each([
    ['src/app/orders.ts', [...ANGULAR_RESTRICTIONS, ...DEV_MODE_RESTRICTIONS]],
    ['src/app/orders.state.ts', [...ANGULAR_RESTRICTIONS, ...DEV_MODE_RESTRICTIONS]],
    ['src/app/app.routes.ts', [...ANGULAR_RESTRICTIONS, ...DEV_MODE_RESTRICTIONS, ROUTE_FUNCTION_RESTRICTION]],
    ['src/app/orders.action.ts', ACTION_RESTRICTIONS],
    ['src/app/orders.actions.ts', ACTION_RESTRICTIONS],
    ['src/app/orders.spec.ts', VITEST_RESTRICTIONS],
    ['src/app/orders.stories.ts', ANGULAR_RESTRICTIONS]
  ])('keeps every syntax entry for %s', async (filePath, entries) => {
    const rule = await presetRule(filePath, SYNTAX_ID);

    expect(rule).toStrictEqual([2, ...entries]);
  });

  it.each(['src/app/app.ts', 'src/app/ui/table.ts', 'src/feature/orders.ts'])(
    'keeps the process.env entry for %s',
    async (filePath) => {
      const rule = await presetRule(filePath, ENV_ID);

      expect(rule).toStrictEqual([2, PROCESS_ENV]);
    }
  );
});
