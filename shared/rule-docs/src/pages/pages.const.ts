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
import { LONG_OPTION_SOURCES } from './long-option-sources.const.ts';
import { PAGE_SAMPLES } from './page-samples.const.ts';

/** Every page; a rule has its full entry on the first page that turns it on. */
export const PAGES: RulePage[] = [
  {
    id: 'base',
    title: 'Base',
    intro: 'This preset checks JavaScript and TypeScript files: `.js`, `.jsx`, `.cjs`, `.mjs`, `.ts`, `.tsx`, `.cts` and `.mts`.',
    preset: { linter: 'eslint', config: base },
    longOptionSources: LONG_OPTION_SOURCES.base,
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
    longOptionSources: LONG_OPTION_SOURCES.typescript,
    samples: PAGE_SAMPLES.typescript,
    extended: extendedRules.typescript
  },
  {
    id: 'angular',
    title: 'Angular',
    intro: 'This preset checks Angular code in `.ts` files. It also makes inline templates available to the `angularTemplate` preset.',
    preset: { linter: 'eslint', config: angular },
    longOptionSources: LONG_OPTION_SOURCES.angular,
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
    intro:
      'This preset checks Vitest tests: `*.spec.ts`, `*.spec.js`, `*.test.ts` and `*.test.js`. One rule checks the `.ts` files below `src/`.',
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
      'This preset checks the production `.ts` files of a server on Fastify and Pino, not its tests, stories, `*.config.ts` and `*.setup.ts` files. It is not part of `recommended`: add it after `recommended`. Here `no-console` reports every `console` call, also `console.warn` and `console.error`: log with Pino. `no-restricted-syntax` has three more checks than on the TypeScript page: choose your own status instead of `new HttpError(response.status)`, log an error as `{ err: error }`, and in `feature/` and `domain-logic/` use `request.log`, which knows the request, instead of `app.log`. Handing the logger to a function, as in `useAppLogger(app.log)`, passes. `no-restricted-properties` reports `process.stdout` and `process.stderr`.',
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
    intro:
      'This preset checks imports in JavaScript and TypeScript files, and each `package.json`. Below `src/`, it also keeps `fetch` in `data-access/` and `process.env` in `config/`.',
    preset: { linter: 'eslint', config: boundaries },
    longOptionSources: LONG_OPTION_SOURCES.boundaries,
    samples: PAGE_SAMPLES.boundaries,
    extended: extendedRules.boundaries
  },
  {
    id: 'stylelint',
    title: 'Stylelint',
    intro:
      'This preset checks `.css` and `.scss` files, and the inline `styles` of Angular components. It also reports a `stylelint-disable` comment that names no rule, gives no reason after `--` or hides no problem. Examples of other rules may write out colors to stay short.',
    preset: { linter: 'stylelint', config: stylelint },
    longOptionSources: LONG_OPTION_SOURCES.stylelint,
    samples: PAGE_SAMPLES.stylelint,
    extended: extendedRules.stylelint
  }
];
