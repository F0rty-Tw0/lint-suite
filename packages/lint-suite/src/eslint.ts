import type { ConfigArray } from 'typescript-eslint';

import { angularTemplate } from './lib/angular-template.ts';
import { angular } from './lib/angular.ts';
import { base } from './lib/base.ts';
import { boundaries } from './lib/boundaries.ts';
import { javascript } from './lib/javascript.ts';
import { json } from './lib/json.ts';
import { playwright } from './lib/playwright.ts';
import { prettier } from './lib/prettier.ts';
import { rxjs } from './lib/rxjs.ts';
import { storybook } from './lib/storybook.ts';
import { typescript } from './lib/typescript.ts';
import { vitest } from './lib/vitest.ts';

/**
 * Default setup for a JS and TS project; framework and test presets are added separately.
 *
 * Includes, in order: {@link base}, {@link javascript}, {@link typescript}, {@link json}, {@link boundaries}, then
 * {@link prettier} last so it turns off formatting rules that conflict with Prettier.
 *
 * Not included: {@link angular}, {@link angularTemplate}, {@link rxjs}, {@link storybook}, {@link vitest},
 * {@link playwright}.
 */
export const recommended: ConfigArray = [
  ...base,
  ...javascript,
  ...typescript,
  ...json,
  ...boundaries,
  ...prettier // Must be last to disable formatting rules that conflict with Prettier
];

export {
  base,
  javascript,
  typescript,
  angular,
  angularTemplate,
  rxjs,
  json,
  boundaries,
  storybook,
  vitest,
  playwright,
  prettier
};
