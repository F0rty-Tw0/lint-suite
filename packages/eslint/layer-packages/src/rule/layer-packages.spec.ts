import { escapeRegExp } from '@lint-suite/rule-internals/selector-classes.ts';
import { writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import type { RuleTester } from 'eslint';
import { afterAll } from 'vitest';

import type { PackageEntry, PackageTable } from './common/layer-packages.type.ts';
import { rule, ruleTester } from './test/utils/rule-under-test.spec.util.ts';

const UI = 'src/app/orders/ui/order-card.component.ts';
const FEATURE = 'src/app/orders/feature/orders.component.ts';
const DOMAIN_LOGIC = 'src/app/orders/domain-logic/order.service.ts';
const DATA_ACCESS = 'src/app/orders/data-access/order.api.ts';
const UTILS = 'src/app/orders/utils/order.util.ts';
const COMMON = 'src/app/orders/common/order.type.ts';
const CONFIG = 'src/app/config/app.config.ts';
const NO_LAYER = 'src/app/app.routes.ts';
const STATE_SERVICE = 'src/app/orders/domain-logic/order.state.service.ts';

const IN_FEATURE = "in 'feature/'";
const IN_SCREEN_LAYERS = "in 'feature/' or 'domain-logic/'";
const IN_ACTION_LAYERS = "in 'feature/', 'domain-logic/' or 'data-access/'";
const IN_STATE_SERVICES = "in files that match '**/*.state.service.ts'";

const ROUTER_IMPORT = "import { Router } from '@angular/router';";
const STORE_IMPORT = "import { Store } from '@ngxs/store';";
const ROUTE_IMPORT = "import { ActivatedRoute } from '@angular/router';";
const FORMAT_IMPORT = "import { format } from 'date-fns';";
const LODASH_IMPORT = "import _ from 'lodash';";
const GOT_IMPORT = "import { get } from 'got';";

const workspace = writeTempWorkspace({
  'test/shop/pnpm-workspace.yaml': '',
  'test/shop/libs/ui/package.json': '{}',
  'test/shop/libs/common/package.json': '{}',
  'test/shop/libs/orders/package.json': '{}'
});

afterAll(workspace.dispose);

const accepted = (filename: string, code: string): RuleTester.ValidTestCase => {
  const name = `accepts ${code} in ${filename}`;
  const testCase: RuleTester.ValidTestCase = { name, filename, code };

  return testCase;
};

const importError = (name: string, source: string, places: string): RuleTester.TestCaseError => {
  const start = escapeRegExp(`'${name}' of '${source}' is allowed only ${places}.`);
  const message = new RegExp(`^${start}`);
  const error: RuleTester.TestCaseError = { message };

  return error;
};

const reported = (filename: string, code: string, ...errors: RuleTester.TestCaseError[]): RuleTester.InvalidTestCase => {
  const name = `reports ${code} in ${filename}`;
  const testCase: RuleTester.InvalidTestCase = { name, filename, code, errors };

  return testCase;
};

const reportedNames = (filename: string, source: string, places: string, names: string[]): RuleTester.InvalidTestCase[] => {
  return names.map((name) => reported(filename, `import { ${name} } from '${source}';`, importError(name, source, places)));
};

const acceptedNames = (filename: string, source: string, names: string[]): RuleTester.ValidTestCase[] => {
  return names.map((name) => accepted(filename, `import { ${name} } from '${source}';`));
};

const inEach = (filenames: string[], code: string, error: RuleTester.TestCaseError): RuleTester.InvalidTestCase[] => {
  return filenames.map((filename) => reported(filename, code, error));
};

const acceptedInEach = (filenames: string[], code: string): RuleTester.ValidTestCase[] => {
  return filenames.map((filename) => accepted(filename, code));
};

const withPackages = <TCase extends RuleTester.ValidTestCase>(packages: PackageTable, testCase: TCase, name: string): TCase => {
  const options = [{ packages }];
  const changed: TCase = { ...testCase, options, name };

  return changed;
};

const TRANSLATION_NAMES = ['TranslocoService', 'translate', 'translateObject', 'translateSignal', 'translateObjectSignal'];
const STORE_NAMES = ['Store', 'Select', 'select', 'dispatch', 'createSelectMap', 'createDispatchMap'];
const FREE_STORE_NAMES = ['State', 'Action', 'Selector', 'StateToken', 'StateContext', 'provideStore', 'provideStates'];

const routerError = importError('Router', '@angular/router', IN_SCREEN_LAYERS);
const routeError = importError('ActivatedRoute', '@angular/router', IN_FEATURE);
const storeError = importError('Store', '@ngxs/store', IN_STATE_SERVICES);
const actionsError = importError('Actions', '@ngxs/store', IN_ACTION_LAYERS);
const requestError = importError('FastifyRequest', 'fastify', IN_FEATURE);

const TEST_CODE = [
  'src/app/orders/ui/order-card.component.spec.ts',
  'src/app/orders/ui/order-card.component.test.ts',
  'src/app/orders/ui/order-card.e2e.ts',
  'src/app/orders/ui/order-card.e2e-spec.ts',
  'src/app/orders/ui/order-card.stories.ts',
  'src/app/orders/ui/order-card.story.ts',
  'src/app/orders/ui/order-card.stub.ts',
  'src/app/orders/ui/order-card.mock.ts',
  'src/app/orders/ui/order-card.spec.util.ts',
  'src/app/orders/ui/test/order-card.ts',
  'src/app/orders/ui/tests/order-card.ts',
  'src/app/orders/ui/testing/order-card.ts',
  'src/app/orders/ui/__tests__/order-card.ts',
  'src/app/orders/ui/__mocks__/order-card.ts',
  'e2e/src/ui/order-card.ts'
];

const FREE_PLACES = [CONFIG, NO_LAYER, 'src/configs/server.ts', 'src/app/config/routes/orders.ts'];

const formatEntry: PackageEntry = { names: ['format'], layers: ['utils'], message: 'Call formatDate().' };
const routerEntry: PackageEntry = { names: ['Router'], layers: ['ui'] };
const lodashEntry: PackageEntry = { names: ['default'], layers: [] };
const gotEntry: PackageEntry = { names: ['get'], layers: ['data-access'], files: ['**/*.{api,client}.ts'] };
const FORMAT_IN_UTILS: PackageTable = { 'date-fns': [formatEntry] };
const ROUTER_IN_UI: PackageTable = { '@angular/router': [routerEntry] };
const ROUTER_OFF: PackageTable = { '@angular/router': [] };
const LODASH_IN_NO_LAYER: PackageTable = { lodash: [lodashEntry] };
const GOT_BY_LAYER_AND_FILE: PackageTable = { got: [gotEntry] };

const freePlaceCodes = ["import { ActivatedRoute, Router } from '@angular/router';", "import type { FastifyRequest } from 'fastify';"];
const testCode = `${ROUTER_IMPORT} ${STORE_IMPORT}`;

const acceptedGroups: RuleTester.ValidTestCase[][] = [
  // Names outside the table.
  acceptedNames(UI, '@angular/router', ['RouterLinkActive', 'RouterOutlet']),
  acceptedNames(UI, '@jsverse/transloco', ['TranslocoPipe', 'TranslocoDirective']),
  acceptedNames(DATA_ACCESS, '@ngxs/store', FREE_STORE_NAMES),
  acceptedNames(DATA_ACCESS, 'fastify', ['FastifyBaseLogger', 'FastifyInstance']),
  // Places where a name is allowed.
  acceptedNames(FEATURE, '@angular/common', ['Location']),
  acceptedNames(DOMAIN_LOGIC, '@angular/platform-browser', ['Title', 'Meta']),
  acceptedNames(FEATURE, '@angular/service-worker', ['SwUpdate', 'SwPush']),
  acceptedNames(DOMAIN_LOGIC, '@jsverse/transloco', TRANSLATION_NAMES),
  acceptedInEach([FEATURE, DOMAIN_LOGIC, DATA_ACCESS], "import { Actions } from '@ngxs/store';"),
  acceptedNames(FEATURE, 'fastify', ['FastifyRequest', 'FastifyReply']),
  acceptedNames(STATE_SERVICE, '@ngxs/store', STORE_NAMES),
  acceptedInEach(['src/app/order.state.service.ts', 'src/app/orders/ui/order.state.service.ts'], STORE_IMPORT),
  freePlaceCodes.flatMap((code) => acceptedInEach(FREE_PLACES, code)),
  // Not checked.
  acceptedInEach(TEST_CODE, testCode),
  acceptedInEach(['tools/ui/build.ts', 'vite.config.ts'], STORE_IMPORT)
];

const acceptedCases = acceptedGroups.flat();

const valid: RuleTester.ValidTestCase[] = [
  ...acceptedCases,
  // Imports as real projects write them.
  accepted(UI, "import { RouterLink } from '@angular/router';"),
  accepted(DOMAIN_LOGIC, ROUTER_IMPORT),
  accepted('src/app/language/domain-logic/language.service.ts', "import { TranslocoService } from '@jsverse/transloco';"),
  accepted(FEATURE, "import { TranslocoService } from '@jsverse/transloco';"),
  accepted(FEATURE, "import { ActivatedRoute } from '@angular/router';"),
  accepted('src/app/deck/domain-logic/deck.state.service.ts', STORE_IMPORT),
  accepted('src/app/ngxs.config.ts', "import { provideStore } from '@ngxs/store';"),
  accepted('src/app/deck/data-access/deck.providers.ts', "import { provideStates } from '@ngxs/store';"),
  accepted(DATA_ACCESS, "import type { FastifyBaseLogger } from 'fastify';"),
  accepted(UI, "import { Location } from '@angular/common/http';"),
  accepted(UI, "import { Router } from './router';"),
  accepted(UI, "import { toString } from 'constructor';"),
  accepted(UI, "import '@ngxs/store';"),
  accepted(UI, 'export const Router = 1; export { Router as Store };'),
  // The innermost layer folder decides.
  accepted('src/app/orders/ui/orders/feature/orders.component.ts', ROUTER_IMPORT),
  accepted('src/app/uikit/order-card.ts', ROUTER_IMPORT),
  // A project folder with the name of a layer.
  accepted(workspace.file('test/shop/libs/ui/src/lib/back.component.ts'), ROUTER_IMPORT),
  accepted(workspace.file('test/shop/libs/common/src/index.ts'), ROUTER_IMPORT),
  accepted(workspace.file('test/shop/libs/ui/scripts/build.ts'), STORE_IMPORT),
  // Whole packages.
  accepted(FEATURE, "export * from '@angular/router';"),
  accepted(UI, "export * from '@angular/forms';"),
  accepted(CONFIG, "export * from 'fastify';"),
  accepted(UI, "import * as router from '@angular/router'; export const link = router.RouterLink;"),
  accepted(UI, "import * as router from '@angular/router'; export const all = [router];"),
  accepted(UI, "import * as router from '@angular/router'; export const pick = (key: string) => router[key];"),
  accepted(UI, "import * as router from '@angular/router'; export const read = (router: { Router: 1 }) => router.Router;"),
  accepted(UI, "import * as router from '@angular/router'; export const names = { router: { Router: 1 } }.router.Router;"),
  accepted(UI, "import * as router from '@angular/router'; export const { RouterLink, ...rest } = router;"),
  // The option.
  withPackages(ROUTER_IN_UI, accepted(UI, ROUTER_IMPORT), 'accepts a name where the option allows it'),
  withPackages(ROUTER_OFF, accepted(UI, ROUTER_IMPORT), 'accepts every name of a package that the option turns off'),
  withPackages(ROUTER_IN_UI, accepted(UI, ROUTE_IMPORT), 'accepts a default name that the entry in the option leaves out'),
  withPackages(FORMAT_IN_UTILS, accepted(UTILS, FORMAT_IMPORT), 'accepts a new package in its layer'),
  withPackages(LODASH_IN_NO_LAYER, accepted(NO_LAYER, LODASH_IMPORT), 'accepts an empty list of layers in no layer'),
  withPackages(GOT_BY_LAYER_AND_FILE, accepted(DATA_ACCESS, GOT_IMPORT), 'accepts a file that fits layers and files')
];

const reportedGroups: RuleTester.InvalidTestCase[][] = [
  inEach([UI, DATA_ACCESS, UTILS, COMMON], ROUTER_IMPORT, routerError),
  inEach([UI, DOMAIN_LOGIC, DATA_ACCESS, UTILS, COMMON], ROUTE_IMPORT, routeError),
  reportedNames(UI, '@angular/common', IN_SCREEN_LAYERS, ['Location']),
  reportedNames(UI, '@angular/platform-browser', IN_SCREEN_LAYERS, ['Title', 'Meta']),
  reportedNames(DATA_ACCESS, '@angular/service-worker', IN_SCREEN_LAYERS, ['SwUpdate', 'SwPush']),
  reportedNames(UI, '@jsverse/transloco', IN_SCREEN_LAYERS, TRANSLATION_NAMES),
  inEach([UI, UTILS, COMMON], "import { Actions } from '@ngxs/store';", actionsError),
  inEach([DOMAIN_LOGIC, DATA_ACCESS, UI, UTILS, COMMON], "import type { FastifyRequest } from 'fastify';", requestError),
  reportedNames(DOMAIN_LOGIC, 'fastify', IN_FEATURE, ['FastifyReply']),
  reportedNames(FEATURE, '@ngxs/store', IN_STATE_SERVICES, STORE_NAMES),
  inEach([DOMAIN_LOGIC, DATA_ACCESS, UI, CONFIG, NO_LAYER, 'src/main.ts'], STORE_IMPORT, storeError)
];

const defaultTable = reportedGroups.flat();

const importForms: RuleTester.InvalidTestCase[] = [
  reported(UI, "import { Router as AppRouter } from '@angular/router';", { ...routerError, line: 1, column: 10 }),
  reported(UI, "import { 'Router' as AppRouter } from '@angular/router';", routerError),
  reported(UI, "import type { Router } from '@angular/router';", routerError),
  reported(UI, "import { type Router } from '@angular/router';", routerError),
  reported(UI, "import { RouterLink, Router, ActivatedRoute } from '@angular/router';", routerError, routeError),
  reported(UI, "export { Router } from '@angular/router';", { ...routerError, line: 1, column: 10 }),
  reported(UI, "export { Router as AppRouter } from '@angular/router';", routerError),
  reported(UI, "export type { Router } from '@angular/router';", routerError)
];

const namespaceForms: RuleTester.InvalidTestCase[] = [
  reported(FEATURE, "import * as ngxs from '@ngxs/store';\nexport const store = inject(ngxs.Store);", {
    ...storeError,
    line: 2,
    column: 34
  }),
  reported(FEATURE, "import * as ngxs from '@ngxs/store'; export const store = inject(ngxs['Store']);", storeError),
  reported(FEATURE, "import * as ngxs from '@ngxs/store'; export type Box = { store: ngxs.Store };", storeError),
  reported(FEATURE, "import type * as ngxs from '@ngxs/store'; export type Box = typeof ngxs.Store;", storeError),
  reported(FEATURE, "import * as ngxs from '@ngxs/store'; const { Store: AppStore } = ngxs;", storeError),
  reported(FEATURE, "import * as ngxs from '@ngxs/store'; export class Box { a = ngxs.Store; b = ngxs.Store; }", storeError),
  reported(
    UI,
    "import * as ngxs from '@ngxs/store'; export const all = [ngxs.Store, ngxs.State, ngxs.Actions];",
    storeError,
    actionsError
  )
];

const packageError = (source: string, names: string): RuleTester.TestCaseError => {
  const data = { source, names };
  const error: RuleTester.TestCaseError = { messageId: 'misplacedPackage', data };

  return error;
};

const STORE_LIST = "'Store', 'Select', 'select', 'dispatch', 'createSelectMap' and 'createDispatchMap'";

const wholePackages: RuleTester.InvalidTestCase[] = [
  reported(UI, "export * from '@angular/router';", packageError('@angular/router', "'Router' and 'ActivatedRoute'")),
  reported(DOMAIN_LOGIC, "export * from '@angular/router';", packageError('@angular/router', "'ActivatedRoute'")),
  reported(UI, "export * as router from '@angular/router';", packageError('@angular/router', "'Router' and 'ActivatedRoute'")),
  reported(UI, "export type * from 'fastify';", packageError('fastify', "'FastifyRequest' and 'FastifyReply'")),
  reported(NO_LAYER, "export * from '@ngxs/store';", packageError('@ngxs/store', STORE_LIST))
];

const places: RuleTester.InvalidTestCase[] = [
  reported('src/app/orders/feature/orders/ui/order-card.ts', ROUTER_IMPORT, routerError),
  reported('src/app/orders/ui/order-card/utils/order-card.util.ts', ROUTER_IMPORT, routerError),
  // A config folder inside a layer stays that layer, and a layer inside a config folder is a layer.
  reported('src/app/orders/ui/config/order-card.ts', ROUTER_IMPORT, routerError),
  reported('src/config/ui/order-card.ts', ROUTER_IMPORT, routerError),
  // The workspace itself lies below a folder named `test`.
  reported(workspace.file('test/shop/libs/ui/src/lib/ui/back.component.ts'), ROUTER_IMPORT, routerError),
  reported(workspace.file('test/shop/libs/orders/src/lib/data-access/order.api.ts'), ROUTER_IMPORT, routerError),
  reported(workspace.file('test/shop/libs/ui/src/lib/back.component.ts'), STORE_IMPORT, storeError)
];

const BY_LAYER_AND_FILE = "in 'data-access/' and there in files that match '**/*.{api,client}.ts'";
const routerMessage = "'Router' of '@angular/router' is allowed only in 'ui/'.";
const formatMessage = "'format' of 'date-fns' is allowed only in 'utils/'. Call formatDate().";
const lodashError = importError('default', 'lodash', 'outside the layer folders');
const gotError = importError('get', 'got', BY_LAYER_AND_FILE);
const replacedCase = reported(FEATURE, ROUTER_IMPORT, { message: routerMessage });
const addedCase = reported(FEATURE, FORMAT_IMPORT, { message: formatMessage });
const keptCase = reported(UI, ROUTER_IMPORT, routerError);
const otherPackageCase = reported(FEATURE, STORE_IMPORT, storeError);
const noLayerCase = reported(UTILS, LODASH_IMPORT, lodashError);
const wrongFileCase = reported('src/orders/data-access/order.db.ts', GOT_IMPORT, gotError);
const wrongLayerCase = reported('src/orders/feature/order.api.ts', GOT_IMPORT, gotError);

const optionCases: RuleTester.InvalidTestCase[] = [
  withPackages(ROUTER_IN_UI, replacedCase, 'reports with an entry that replaces the default, without advice'),
  withPackages(FORMAT_IN_UTILS, addedCase, 'reports a name of a new package with its message'),
  withPackages(FORMAT_IN_UTILS, keptCase, 'keeps the default table beside a new package'),
  withPackages(ROUTER_OFF, otherPackageCase, 'keeps the other packages when one is turned off'),
  withPackages(LODASH_IN_NO_LAYER, noLayerCase, 'reports a default import in every layer for an empty list of layers'),
  withPackages(GOT_BY_LAYER_AND_FILE, wrongFileCase, 'reports a file of the right layer that matches no glob'),
  withPackages(GOT_BY_LAYER_AND_FILE, wrongLayerCase, 'reports a file of the wrong layer that matches a glob')
];

const invalid = [...defaultTable, ...importForms, ...namespaceForms, ...wholePackages, ...places, ...optionCases];

ruleTester.run('layer-packages/layer-packages', rule, { valid, invalid });
