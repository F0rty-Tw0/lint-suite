import assert from 'node:assert/strict';

import { BOUNDARY_ELEMENTS, BOUNDARY_FILES, BOUNDARY_POLICIES } from '@lint-suite/rule-internals/common/boundaries.const.ts';
import { ruleTesterOf } from '@lint-suite/rule-test-support/utils/rule-tester.spec.util.ts';
import type { ESLint, RuleTester } from 'eslint';

import plugin from '../../../index.ts';

const pluginRule = plugin.rules?.['barrel-layers'];

assert.ok(pluginRule);

export const rule: NonNullable<ESLint.Plugin['rules']>[string] = pluginRule;

export const ruleTester = ruleTesterOf();

export const options: unknown[] = [{ policies: BOUNDARY_POLICIES }];

/** The settings of the `boundaries` preset, for a workspace in `root`. */
export const settingsFor = (root: string): NonNullable<RuleTester.ValidTestCase['settings']> => {
  const settings: NonNullable<RuleTester.ValidTestCase['settings']> = {
    'boundaries/root-path': root,
    'boundaries/elements': BOUNDARY_ELEMENTS,
    'boundaries/files': BOUNDARY_FILES
  };

  return settings;
};
