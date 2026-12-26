import { join } from 'node:path';

import {
  BINDINGS_FIRST_RESTRICTION,
  ERROR_HANDLER_RESTRICTION,
  FIELD_AFTER_CONSTRUCTOR_RESTRICTION
} from '@lint-suite/rule-internals/common/angular-restrictions.const.ts';
import { ESLint } from 'eslint';
import type { Linter } from 'eslint';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import { angular } from './angular.ts';

const GLOBALS_RULE = 'no-restricted-globals';
const TYPES_RULE = '@typescript-eslint/no-restricted-types';
const SYNTAX_RULE = 'no-restricted-syntax';
const AST_RULES = [GLOBALS_RULE, TYPES_RULE, SYNTAX_RULE];
const RESTRICTION_NAMES = new Map([
  [ERROR_HANDLER_RESTRICTION.message, 'handler'],
  [BINDINGS_FIRST_RESTRICTION.message, 'bindings'],
  [FIELD_AFTER_CONSTRUCTOR_RESTRICTION.message, 'constructor']
]);
const SOURCE_FILE = 'orders/orders.component.ts';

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

const reported = async (linter: ESLint, code: string, file: string): Promise<string[]> => {
  const [result] = await linter.lintText(code, { filePath: join(import.meta.dirname, file) });
  const messages = result?.messages ?? [];

  return messages.map(({ ruleId, message }) => RESTRICTION_NAMES.get(message) ?? ruleId ?? message);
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

const GUARD = 'export const ordersGuard: CanActivateFn = () => true;';
const RESOLVER = 'export const ordersResolver: ResolveFn<Order> = () => ORDER;';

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
  ['private api = inject(Api);\npublic id = input(0);', ['bindings']],
  ['private api = inject(Api);\npublic id = input.required<number>();', ['bindings']],
  ['private api = inject(Api);\npublic saved = output<void>();', ['bindings']],
  ['private api = inject(Api);\npublic open = model(false);', ['bindings']],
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
      const rules = await reported(eslint, code, SOURCE_FILE);

      expect(rules).toStrictEqual([GLOBALS_RULE]);
    });

    it.each(OTHER_READS)('WHEN %s stands in production code THEN it is not reported', async (code) => {
      const rules = await reported(eslint, code, SOURCE_FILE);

      expect(rules).toStrictEqual([]);
    });

    it.each(NON_PRODUCTION_FILES)('WHEN %s reads window THEN it is not reported', async (file) => {
      const rules = await reported(eslint, 'export const width = window.innerWidth;', file);

      expect(rules).toStrictEqual([]);
    });
  });

  describe('GIVEN a route guard or resolver', () => {
    it.each([GUARD, RESOLVER])('WHEN %s stands outside feature/ THEN it is reported', async (code) => {
      const rules = await reported(eslint, code, 'orders/domain-logic/orders.guard.ts');

      expect(rules).toStrictEqual([TYPES_RULE]);
    });

    it.each(['orders/feature/orders.guard.ts', 'orders/feature-list/orders.guard.ts', 'orders/domain-logic/orders.guard.spec.ts'])(
      'WHEN it stands in %s THEN it is not reported',
      async (file) => {
        const rules = await reported(eslint, GUARD, file);

        expect(rules).toStrictEqual([]);
      }
    );
  });

  describe('GIVEN a project that itself lies below feature/', () => {
    const project = join(import.meta.dirname, 'feature', 'orders');
    let preset: Linter.Config[];

    beforeAll(async () => {
      vi.resetModules();
      vi.spyOn(process, 'cwd').mockReturnValue(project);

      const module = await import('./angular.ts');

      preset = module.angular;
    });

    afterAll(() => {
      vi.restoreAllMocks();
    });

    it('WHEN it holds a route guard THEN it is not reported', async () => {
      const linter = linterFor(project, preset);
      const rules = await reported(linter, GUARD, 'feature/orders/orders.guard.ts');

      expect(rules).toStrictEqual([]);
    });
  });

  describe('GIVEN a class with handleError', () => {
    it.each(HANDLERS)('WHEN %s is linted THEN %j is reported', async (code, expected) => {
      const rules = await reported(eslint, code, SOURCE_FILE);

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
