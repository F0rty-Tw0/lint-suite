import {
  angular,
  angularTemplate,
  base,
  boundaries,
  fastify,
  javascript,
  json,
  playwright,
  rxjs,
  storybook,
  typescript,
  vitest
} from 'lint-suite/eslint';
import { stylelint } from 'lint-suite/stylelint';

import type { RulePage } from '../common/rule-docs.type.ts';
import { extendedRules } from './extended-rules.ts';
import { PAGE_SAMPLES } from './page-samples.const.ts';

/** Every page; a rule has its full entry on the first page that turns it on. */
export const PAGES: RulePage[] = [
  {
    id: 'base',
    title: 'Base',
    intro: 'This preset checks JavaScript and TypeScript files: `.js`, `.jsx`, `.cjs`, `.mjs`, `.ts`, `.tsx`, `.cts` and `.mts`.',
    preset: { linter: 'eslint', config: base },
    longOptionSources: {
      '@stylistic/padding-line-between-statements': 'packages/lint-suite/src/lib/base-practices.ts'
    },
    samples: PAGE_SAMPLES.base,
    extended: extendedRules.base
  },
  {
    id: 'javascript',
    title: 'JavaScript',
    intro: 'This preset checks JavaScript files: `.js`, `.jsx`, `.cjs` and `.mjs`.',
    preset: { linter: 'eslint', config: javascript },
    longOptionSources: {},
    samples: PAGE_SAMPLES.javascript,
    extended: extendedRules.javascript
  },
  {
    id: 'typescript',
    title: 'TypeScript',
    intro: 'This preset checks TypeScript files: `.ts`, `.tsx`, `.cts` and `.mts`.',
    preset: { linter: 'eslint', config: typescript },
    longOptionSources: {
      '@typescript-eslint/naming-convention': 'packages/lint-suite/src/lib/typescript-consistency.ts',
      'import-x/order': 'packages/lint-suite/src/lib/typescript-imports.ts'
    },
    samples: PAGE_SAMPLES.typescript,
    extended: extendedRules.typescript
  },
  {
    id: 'angular',
    title: 'Angular',
    intro: 'This preset checks Angular code in `.ts` files. It also makes inline templates available to the `angularTemplate` preset.',
    preset: { linter: 'eslint', config: angular },
    longOptionSources: {
      'no-restricted-imports': 'packages/lint-suite/src/lib/angular-barrels.ts'
    },
    samples: PAGE_SAMPLES.angular,
    extended: extendedRules.angular
  },
  {
    id: 'angular-template',
    title: 'Angular templates',
    intro: 'This preset checks Angular templates in `.html` files.',
    preset: { linter: 'eslint', config: angularTemplate },
    longOptionSources: {},
    samples: PAGE_SAMPLES['angular-template'],
    extended: extendedRules['angular-template']
  },
  {
    id: 'rxjs',
    title: 'RxJS',
    intro: 'This preset checks RxJS code in JavaScript and TypeScript files.',
    preset: { linter: 'eslint', config: rxjs },
    longOptionSources: {},
    samples: PAGE_SAMPLES.rxjs,
    extended: extendedRules.rxjs
  },
  {
    id: 'vitest',
    title: 'Vitest',
    intro: 'This preset checks Vitest tests: `*.spec.ts`, `*.spec.js`, `*.test.ts` and `*.test.js`.',
    preset: { linter: 'eslint', config: vitest },
    longOptionSources: {},
    samples: PAGE_SAMPLES.vitest,
    extended: extendedRules.vitest
  },
  {
    id: 'playwright',
    title: 'Playwright',
    intro: 'This preset checks Playwright tests: `*.e2e.ts` and `*.e2e.js`.',
    preset: { linter: 'eslint', config: playwright },
    longOptionSources: {},
    samples: PAGE_SAMPLES.playwright,
    extended: extendedRules.playwright
  },
  {
    id: 'fastify',
    title: 'Fastify',
    intro:
      'This preset checks the production `.ts` files of a server on Fastify and Pino, not its tests, stories, `*.config.ts` and `*.setup.ts` files. It is not part of `recommended`: add it after `recommended`. Here `no-console` reports every `console` call, also `console.warn` and `console.error`: log with Pino. `no-restricted-syntax` has two more checks than on the TypeScript page: choose your own status instead of `new HttpError(response.status)`, and log an error as `{ err: error }`.',
    preset: { linter: 'eslint', config: fastify },
    longOptionSources: {},
    samples: PAGE_SAMPLES.fastify,
    extended: extendedRules.fastify
  },
  {
    id: 'json',
    title: 'JSON',
    intro: 'This preset checks `.json` files.',
    preset: { linter: 'eslint', config: json },
    longOptionSources: {},
    samples: PAGE_SAMPLES.json,
    extended: extendedRules.json
  },
  {
    id: 'storybook',
    title: 'Storybook',
    intro: 'This preset checks Storybook stories and the `.storybook/main` file.',
    preset: { linter: 'eslint', config: storybook },
    longOptionSources: {},
    samples: PAGE_SAMPLES.storybook,
    extended: extendedRules.storybook
  },
  {
    id: 'boundaries',
    title: 'Boundaries',
    intro: 'This preset checks imports in JavaScript and TypeScript files, and each `package.json`.',
    preset: { linter: 'eslint', config: boundaries },
    longOptionSources: {
      '@typescript-eslint/no-restricted-imports': 'packages/lint-suite/src/lib/layer-restrictions.const.ts',
      'boundaries/dependencies': 'shared/rule-internals/src/common/boundaries.const.ts',
      'modular-boundaries/modular-boundaries': 'packages/lint-suite/src/lib/project-constraints.const.ts'
    },
    samples: PAGE_SAMPLES.boundaries,
    extended: extendedRules.boundaries
  },
  {
    id: 'stylelint',
    title: 'Stylelint',
    intro: 'This preset checks `.css` and `.scss` files, and the inline `styles` of Angular components.',
    preset: { linter: 'stylelint', config: stylelint },
    longOptionSources: {
      'order/properties-order': 'packages/lint-suite/src/stylelint.ts'
    },
    samples: PAGE_SAMPLES.stylelint,
    extended: extendedRules.stylelint
  }
];
