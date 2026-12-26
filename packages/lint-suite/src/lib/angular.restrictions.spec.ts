import { join } from 'node:path';

import {
  BINDINGS_FIRST_RESTRICTION,
  ERROR_HANDLER_RESTRICTION,
  FIELD_AFTER_CONSTRUCTOR_RESTRICTION
} from '@lint-suite/rule-internals/common/angular-restrictions.const.ts';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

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
const linterFor = (cwd: string): ESLint => {
  const parserOptions = { projectService: false };
  const languageOptions = { parserOptions };
  const untyped = { files: ['**/*.ts'], languageOptions };
  const overrideConfig = [...angular, untyped];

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
  '.storybook/preview.ts'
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
  ['class AppHandler implements ErrorHandler { public handleError(error: unknown): void {} }', []],
  ['class OrdersApi { public handleError(error: HttpErrorResponse): void {} }', []]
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
  ['private api = inject(Api);\npublic saved = outputFromObservable(this.api.saved$);', []]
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

    it('WHEN the linted project itself lies below feature/ THEN it is not reported', async () => {
      const linter = linterFor(join(import.meta.dirname, 'feature', 'orders'));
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
