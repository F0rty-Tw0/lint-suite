import * as lintSuite from 'lint-suite/eslint';
import type { OxlintConfig } from 'oxlint';

import { oxlintOverlap } from './eslint.ts';
import {
  angular as oxlintAngular,
  playwright as oxlintPlaywright,
  recommended as oxlintRecommended,
  rxjs as oxlintRxjs,
  storybook as oxlintStorybook,
  vitest as oxlintVitest
} from './index.ts';
import { defineLintSuiteConfig } from './utils/define-lint-suite-config.util.ts';

type LintSuitePreset = typeof lintSuite.recommended;

const mirror = (preset: LintSuitePreset, oxlint: OxlintConfig): LintSuitePreset => {
  const config = defineLintSuiteConfig(oxlint);
  const overlap = oxlintOverlap(config);
  const mirrored = [...preset, ...overlap];

  return mirrored;
};

/**
 * The `lint-suite/eslint` `recommended` preset with every rule the oxlint `recommended` preset runs turned off, for
 * those files only. Use it in ESLint next to the oxlint `recommended` preset, so each rule runs in one tool.
 */
export const recommended: LintSuitePreset = mirror(lintSuite.recommended, oxlintRecommended);

/**
 * The `lint-suite/eslint` `angular` preset with every rule the oxlint `angular` preset runs turned off, for those files
 * only. Use it in ESLint next to the oxlint `angular` preset; add {@link angularTemplate} for `.html` templates.
 */
export const angular: LintSuitePreset = mirror(lintSuite.angular, oxlintAngular);

/**
 * The `lint-suite/eslint` `rxjs` preset with the rules the oxlint `rxjs` preset runs turned off. ESLint keeps the
 * type-aware RxJS rules that oxlint cannot run. Use it next to the oxlint `rxjs` preset.
 */
export const rxjs: LintSuitePreset = mirror(lintSuite.rxjs, oxlintRxjs);

/**
 * The `lint-suite/eslint` `storybook` preset with every rule the oxlint `storybook` preset runs turned off, for those
 * files only. Use it in ESLint next to the oxlint `storybook` preset.
 */
export const storybook: LintSuitePreset = mirror(lintSuite.storybook, oxlintStorybook);

/**
 * The `lint-suite/eslint` `vitest` preset with every rule the oxlint `vitest` preset runs turned off, for those files
 * only. Use it in ESLint next to the oxlint `vitest` preset.
 */
export const vitest: LintSuitePreset = mirror(lintSuite.vitest, oxlintVitest);

/**
 * The `lint-suite/eslint` `playwright` preset with every rule the oxlint `playwright` preset runs turned off, for those
 * files only. Use it in ESLint next to the oxlint `playwright` preset.
 */
export const playwright: LintSuitePreset = mirror(lintSuite.playwright, oxlintPlaywright);

/**
 * The `lint-suite/eslint` `angularTemplate` preset, unchanged: oxlint does not lint `.html` Angular templates.
 */
export const angularTemplate: LintSuitePreset = lintSuite.angularTemplate;

/**
 * The `lint-suite/eslint` `fastify` preset, unchanged: oxlint has no `fastify` preset. Add it after the other presets. With
 * `oxlintOverlap`, add it after that too, or the overlap turns `no-console` and `no-restricted-syntax` off again.
 */
export const fastify: LintSuitePreset = lintSuite.fastify;

/**
 * The `lint-suite/eslint` `json` preset, unchanged: oxlint does not lint `.json` files.
 */
export const json: LintSuitePreset = lintSuite.json;

/**
 * The `lint-suite/eslint` `prettier` preset, unchanged: it only turns rules off.
 */
export const prettier: LintSuitePreset = lintSuite.prettier;
