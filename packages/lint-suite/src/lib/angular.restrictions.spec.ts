import { join } from 'node:path';

import {
  BINDINGS_FIRST_RESTRICTION,
  EARLY_LOADING_RESTRICTION,
  ERROR_HANDLER_RESTRICTION,
  FIELD_AFTER_CONSTRUCTOR_RESTRICTION,
  RESOURCE_READ_RESTRICTION
} from '@lint-suite/rule-internals/common/angular-restrictions.const.ts';
import { ESLint } from 'eslint';
import type { Linter } from 'eslint';
import { describe, expect, it } from 'vitest';

import { angular } from './angular.ts';

const GLOBALS_RULE = 'no-restricted-globals';
const TYPES_RULE = '@typescript-eslint/no-restricted-types';
const SYNTAX_RULE = 'no-restricted-syntax';
const AST_RULES = [GLOBALS_RULE, TYPES_RULE, SYNTAX_RULE];
const RESTRICTION_NAMES = new Map([
  [ERROR_HANDLER_RESTRICTION.message, 'handler'],
  [BINDINGS_FIRST_RESTRICTION.message, 'bindings'],
  [FIELD_AFTER_CONSTRUCTOR_RESTRICTION.message, 'constructor'],
  [RESOURCE_READ_RESTRICTION.message, 'resource'],
  [EARLY_LOADING_RESTRICTION.message, 'loading']
]);
const SOURCE_FILE = 'orders/orders.component.ts';
const WINDOW_READ = 'export const width = window.innerWidth;';
const FETCH_CALL = "export const orders = fetch('/api/orders');";

/** Runs the three AST rules only, so the linted text needs no TypeScript project. */
const linterFor = (cwd: string, preset: Linter.Config[] = angular): ESLint => {
  const parserOptions = { projectService: false };
  const languageOptions = { parserOptions };
  const untyped = { files: ['**/*.ts'], languageOptions };
  const overrideConfig = [...preset, untyped];

  return new ESLint({
    cwd,
    overrideConfigFile: true,
    overrideConfig,
    ruleFilter: ({ ruleId }): boolean => AST_RULES.includes(ruleId)
  });
};

const eslint = linterFor(process.cwd());

const reportedAt = async (linter: ESLint, code: string, filePath: string): Promise<string[]> => {
  const [result] = await linter.lintText(code, { filePath });
  const messages = result?.messages ?? [];

  return messages.map(({ ruleId, message }) => RESTRICTION_NAMES.get(message) ?? ruleId ?? message);
};

/** Places `file` beside this spec, so below a `src/` folder. */
const reported = async (linter: ESLint, code: string, file: string): Promise<string[]> => {
  return reportedAt(linter, code, join(import.meta.dirname, file));
};

/** Places `file` below the working directory, so its own path decides whether it lies below `src/`. */
const reportedFromRoot = async (code: string, file: string): Promise<string[]> => {
  return reportedAt(eslint, code, join(process.cwd(), file));
};

const BROWSER_READS = [
  'export const width = window.innerWidth;',
  'export const language = navigator.language;',
  "export const theme = sessionStorage.getItem('theme');",
  "export const isDark = matchMedia('(prefers-color-scheme: dark)').matches;",
  'export const observer = new IntersectionObserver(() => undefined);',
  'export const observer = new MutationObserver(() => undefined);',
  'export const observer = new ResizeObserver(() => undefined);',
  'requestAnimationFrame(() => undefined);',
  "export const hasGap = CSS.supports('gap', '1px');"
];

const OTHER_READS = [
  "export const theme = localStorage.getItem('theme');",
  'export const timer = setTimeout(() => undefined, 1);',
  'const window = inject(DOCUMENT).defaultView;\nexport const width = window?.innerWidth;',
  "const view = inject(DOCUMENT).defaultView;\nexport const isDark = view?.matchMedia('print').matches;",
  'const view = inject(DOCUMENT).defaultView;\nexport const observer = view && new view.ResizeObserver(() => undefined);',
  'export const watch = (observer: ResizeObserver, view: Window): void => observer.disconnect();'
];

const NON_PRODUCTION_FILES = [
  'orders/orders.spec.ts',
  'orders/orders.stories.ts',
  'orders/orders.e2e.ts',
  'orders/orders.stub.ts',
  'orders/orders.worker.ts',
  'orders/test/utils/render.spec.util.ts',
  'testing/render.ts',
  'test-setup.ts',
  'main.ts',
  '.storybook/preview.ts',
  'orders/utils/width.util.ts'
];

const PRODUCTION_FILES = ['src/app/orders/orders.component.ts', 'libs/x/src/lib/a.ts', 'src/app/orders/data-access/orders.ts'];

const OUTSIDE_SOURCE_FILES = [
  'extension/content.ts',
  'extension/content.story.ts',
  'extension/content.e2e-spec.ts',
  'apps/x/extension/feature/content/draggable.ts'
];

const GUARD = 'export const ordersGuard: CanActivateFn = () => true;';
const RESOLVER = 'export const ordersResolver: ResolveFn<Order> = () => ORDER;';
const LAYERS = ['common', 'data-access', 'domain-logic', 'ui', 'utils'];
const GUARD_PLACES = [
  'shop/src/app/feature/orders.guard.ts',
  'shop/src/app/feature-list/orders.guard.ts',
  'shop/src/app/orders.guard.spec.ts'
];

const READS: [string, string[]][] = [
  ['toSignal(plans$.pipe(catchError(() => of(null))))', ['resource']],
  ['toSignal(plans$.pipe(map(toPlans), catchError(() => of(null))))', ['resource']],
  ['toSignal(plans$.pipe(catchError(() => of(null)), map(toPlans)))', ['resource']],
  ['toSignal(plans$.pipe(catchError(() => of(null))), { initialValue: undefined })', ['resource']],
  ['toSignal<Plan[] | null>(plans$.pipe(catchError(() => of(null))))', ['resource']],
  ['toSignal(this.api.getPlans$().pipe(catchError(() => of(null))))', ['resource']],
  ['toSignal(toObservable(this.id).pipe(switchMap(getPlan$), catchError(() => of(null))))', ['resource']],
  ['toSignal(plans$)', []],
  ['toSignal(plans$.pipe(map(toPlans)))', []],
  ['toSignal(ids$.pipe(switchMap((id) => getPlan$(id).pipe(catchError(() => of(null))))))', []],
  ['plans$.pipe(catchError(() => of(null)))', []],
  ['firstValueFrom(plans$.pipe(catchError(() => of(null))))', []],
  ['toSignal(plans$.with(catchError(() => of(null))))', []],
  ['toSignal(plans$, options$.pipe(catchError(() => of(null))))', []],
  // Accepted gaps: the selector follows one plain `.pipe()` call.
  ['toSignal(plans$.pipe(catchError(() => of(null))) as Observable<Plan[]>)', []],
  ['toSignal(plans$.pipe(catchError(() => of(null)))!)', []],
  ['toSignal(plans$?.pipe(catchError(() => of(null))))', []],
  ['toSignal(plans$.pipe(catchError(() => of(null))).pipe(map(toPlans)))', []]
];

const LOADERS: [string, string[]][] = [
  ['public load$(): Read { this.state.loading(true); return this.api.get$(); }', ['loading']],
  ['public load$(): Read { this.state.loading(); return this.api.get$(); }', ['loading']],
  ['load$(): Read { this.state.loading(true); return this.api.get$(); }', ['loading']],
  ['public load$ = (): Read => { this.state.loading(true); return this.api.get$(); };', ['loading']],
  ['public load$(): Read { return defer(() => this.start$()); }', []],
  ['public load$(): Read { return defer(() => { this.state.loading(true); return this.api.get$(); }); }', []],
  ['private start$(): Read { this.state.loading(true); return this.api.get$(); }', []],
  ['protected start$(): Read { this.state.loading(true); return this.api.get$(); }', []],
  ['#start$(): Read { this.state.loading(true); return this.api.get$(); }', []],
  ['public load(): void { this.state.loading(true); }', []],
  ['public cancel$(): Read { this.state.loading(false); return EMPTY; }', []],
  ["public save$(): Read { this.toast.loading('Saving'); return this.api.save$(); }", []],
  ['public load$(): Read { this.state.reset(); return this.api.get$(); }', []],
  ['public load$Now(): Read { this.state.loading(true); return this.api.get$(); }', []],
  // Accepted gaps: only a plain statement of the method body itself is read.
  ['public load$(): Read { if (this.isIdle) this.state.loading(true); return this.api.get$(); }', []],
  ['public load$(): Read { this.state?.loading(true); return this.api.get$(); }', []]
];

const component = (body: string): string => {
  return `@Component({ selector: 'app-orders', template: '' })\nexport class Orders {\n${body}\n}\n`;
};

const HANDLERS: [string, string[]][] = [
  ['class AppHandler implements ErrorHandler { public handleError(error: Error): void {} }', ['handler']],
  ['class AppHandler extends ErrorHandler { public handleError(error: any): void {} }', ['handler']],
  ['class OrdersApi extends HttpErrorHandler { public handleError(error: HttpErrorResponse): void {} }', []],
  ['class AppHandler implements ErrorHandler { public handleError = (error: Error): void => {}; }', ['handler']],
  ['const handler = class extends ErrorHandler { public handleError(error: Error): void {} };', ['handler']],
  ['class AppHandler implements ErrorHandler { public handleError = (error: unknown): void => {}; }', []],
  ['class AppHandler implements ErrorHandler { public handleError(error: unknown): void {} }', []],
  ['class OrdersApi { public handleError(error: HttpErrorResponse): void {} }', []],
  ['class AppHandler implements ErrorHandler { public handleError(this: AppHandler, error: unknown): void {} }', []],
  ['class AppHandler implements ErrorHandler { public handleError(this: AppHandler, error: Error): void {} }', ['handler']]
];

const MEMBERS: [string, string[]][] = [
  ['private total = signal(0);\npublic id = input(0);', ['bindings']],
  ['private total = signal(0);\npublic id = input.required<number>();', ['bindings']],
  ['private total = signal(0);\npublic saved = output<void>();', ['bindings']],
  ['private total = signal(0);\npublic open = model(false);', ['bindings']],
  ['private api = inject(Api);\nprivate total = signal(0);\npublic id = input(0);', ['bindings']],
  ['private api = inject(Api);\npublic id = input(0);\npublic saved = output<void>();\nprivate total = signal(0);', []],
  ['private plans = toSignal(inject(Api).plans$);\npublic id = input(0);', []],
  ['private open = () => inject(Api);\npublic id = input(0);', ['bindings']],
  ['private open = function () { return inject(Api); };\npublic id = input(0);', ['bindings']],
  ['constructor() {}\nprivate api = inject(Api);', ['constructor']],
  ['public id = input(0);\npublic saved = output<void>();\nprivate api = inject(Api);\nconstructor() {}\npublic save(): void {}', []],
  ['private static count = 0;\npublic id = input(0);', []],
  ['private defaults = inject(Defaults);\npublic size = input(this.defaults.size);', []],
  ['@Input() public name = "";\npublic id = input(0);', []],
  ['private api = inject(Api);\npublic saved = outputFromObservable(this.api.saved$);', []],
  ['public saved = outputFromObservable(inject(Api).saved$);\npublic id = input(0);', []]
];

describe('FEATURE: restrictions of the angular preset', () => {
  describe('GIVEN browser globals', () => {
    it.each(BROWSER_READS)('WHEN %s stands in production code THEN it is reported', async (code) => {
      const rules = await reportedFromRoot(code, 'src/app/orders/orders.component.ts');

      expect(rules).toStrictEqual([GLOBALS_RULE]);
    });

    it.each(PRODUCTION_FILES)('WHEN %s reads window THEN it is reported', async (file) => {
      const rules = await reportedFromRoot(WINDOW_READ, file);

      expect(rules).toStrictEqual([GLOBALS_RULE]);
    });

    it.each(OUTSIDE_SOURCE_FILES)('WHEN %s outside src/ reads window THEN it is not reported', async (file) => {
      const rules = await reportedFromRoot(WINDOW_READ, file);

      expect(rules).toStrictEqual([]);
    });

    it.each([WINDOW_READ, FETCH_CALL])('WHEN %s stands in a pure layer THEN it is reported', async (code) => {
      const rules = await reportedFromRoot(code, 'src/app/orders/feature/orders.ts');

      expect(rules).toStrictEqual([GLOBALS_RULE]);
    });

    it.each(OTHER_READS)('WHEN %s stands in production code THEN it is not reported', async (code) => {
      const rules = await reportedFromRoot(code, 'src/app/orders/orders.component.ts');

      expect(rules).toStrictEqual([]);
    });

    it.each(NON_PRODUCTION_FILES)('WHEN %s reads window THEN it is not reported', async (file) => {
      const rules = await reportedFromRoot(WINDOW_READ, `src/${file}`);

      expect(rules).toStrictEqual([]);
    });
  });

  describe('GIVEN a route guard or resolver', () => {
    it.each([GUARD, RESOLVER])('WHEN %s stands outside feature/ THEN it is reported', async (code) => {
      const rules = await reported(eslint, code, 'orders/domain-logic/orders.guard.ts');

      expect(rules).toStrictEqual([TYPES_RULE]);
    });

    it.each(LAYERS)('WHEN it stands in the layer folder %s of a library THEN it is reported', async (layer) => {
      const rules = await reported(eslint, GUARD, `orders/src/lib/${layer}/orders.guard.ts`);

      expect(rules).toStrictEqual([TYPES_RULE]);
    });

    it('WHEN it stands in src/app/ of an app THEN it is reported', async () => {
      const rules = await reported(eslint, GUARD, 'shop/src/app/orders.guard.ts');

      expect(rules).toStrictEqual([TYPES_RULE]);
    });

    it.each(GUARD_PLACES)('WHEN it stands in %s THEN it is not reported', async (file) => {
      const rules = await reported(eslint, GUARD, file);

      expect(rules).toStrictEqual([]);
    });
  });

  describe('GIVEN a project below feature/ with a config of its own', () => {
    const project = join(import.meta.dirname, 'feature', 'orders');
    const nested = angular.map((config) => {
      const scoped: Linter.Config = { ...config, basePath: project };

      return scoped;
    });
    const linters: [string, ESLint][] = [
      ['the workspace root', linterFor(process.cwd(), nested)],
      ['the project folder', linterFor(project, nested)]
    ];

    it.each(linters)('WHEN ESLint runs in %s THEN a guard in no layer folder is not reported', async (_name, linter) => {
      const rules = await reported(linter, GUARD, 'feature/orders/src/lib/orders.guard.ts');

      expect(rules).toStrictEqual([]);
    });

    it.each(linters)('WHEN ESLint runs in %s THEN a guard in another layer folder is reported', async (_name, linter) => {
      const rules = await reported(linter, GUARD, 'feature/orders/src/lib/domain-logic/orders.guard.ts');

      expect(rules).toStrictEqual([TYPES_RULE]);
    });
  });

  describe('GIVEN a class with handleError', () => {
    it.each(HANDLERS)('WHEN %s is linted THEN %j is reported', async (code, expected) => {
      const rules = await reported(eslint, code, SOURCE_FILE);

      expect(rules).toStrictEqual(expected);
    });
  });

  describe('GIVEN a read in a field', () => {
    it.each(READS)('WHEN it is %s THEN %j is reported', async (read, expected) => {
      const rules = await reported(eslint, component(`public plans = ${read};`), SOURCE_FILE);

      expect(rules).toStrictEqual(expected);
    });
  });

  describe('GIVEN a method that sets loading', () => {
    it.each(LOADERS)('WHEN it is %s THEN %j is reported', async (method, expected) => {
      const rules = await reported(eslint, `export class Orders {\n${method}\n}\n`, SOURCE_FILE);

      expect(rules).toStrictEqual(expected);
    });
  });

  describe('GIVEN the members of a component', () => {
    it.each(MEMBERS)('WHEN they are %s THEN %j is reported', async (body, expected) => {
      const rules = await reported(eslint, component(body), SOURCE_FILE);

      expect(rules).toStrictEqual(expected);
    });

    it('WHEN a class without an Angular decorator has the same order THEN nothing is reported', async () => {
      const code = 'export class Orders {\npublic constructor() {}\nprivate count = input(0);\n}\n';
      const rules = await reported(eslint, code, SOURCE_FILE);

      expect(rules).toStrictEqual([]);
    });
  });
});
