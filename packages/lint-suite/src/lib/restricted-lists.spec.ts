import {
  BINDINGS_FIRST_RESTRICTION,
  EARLY_LOADING_RESTRICTION,
  ERROR_HANDLER_RESTRICTION,
  FIELD_AFTER_CONSTRUCTOR_RESTRICTION,
  RESOURCE_READ_RESTRICTION
} from '@lint-suite/rule-internals/common/angular-restrictions.const.ts';
import type { SyntaxRestriction } from '@lint-suite/rule-internals/common/preset-options.type.ts';
import {
  DERIVED_TYPE_RESTRICTION,
  ENUM_RESTRICTION,
  NAMESPACE_RESTRICTION,
  VOID_VALUE_FROM_RESTRICTION
} from '@lint-suite/rule-internals/common/restricted-syntax.const.ts';
import {
  CALLBACK_EXPECT_RESTRICTION,
  CHAINED_OVERRIDE_RESTRICTION,
  EXISTENCE_RESTRICTION
} from '@lint-suite/rule-internals/common/vitest-restrictions.const.ts';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

import { angular } from './angular.ts';
import { calculatedConfig } from './test/utils/calculated-config.spec.util.ts';
import { typescript } from './typescript.ts';
import { vitest } from './vitest.ts';

const angularFirst = new ESLint({
  overrideConfigFile: true,
  overrideConfig: [...typescript, ...angular, ...vitest]
});
const vitestFirst = new ESLint({
  overrideConfigFile: true,
  overrideConfig: [...typescript, ...vitest, ...angular]
});

const ACTION_LIST: SyntaxRestriction[] = [ENUM_RESTRICTION, VOID_VALUE_FROM_RESTRICTION, DERIVED_TYPE_RESTRICTION];
const BASE_LIST: SyntaxRestriction[] = [
  ENUM_RESTRICTION,
  NAMESPACE_RESTRICTION,
  VOID_VALUE_FROM_RESTRICTION,
  DERIVED_TYPE_RESTRICTION
];
const TEST_LIST: SyntaxRestriction[] = [
  ...BASE_LIST,
  EXISTENCE_RESTRICTION,
  CALLBACK_EXPECT_RESTRICTION,
  CHAINED_OVERRIDE_RESTRICTION
];
const ANGULAR_LIST: SyntaxRestriction[] = [
  ...BASE_LIST,
  ERROR_HANDLER_RESTRICTION,
  BINDINGS_FIRST_RESTRICTION,
  FIELD_AFTER_CONSTRUCTOR_RESTRICTION,
  RESOURCE_READ_RESTRICTION,
  EARLY_LOADING_RESTRICTION
];

const LISTS: [string, SyntaxRestriction[]][] = [
  ['orders.ts', ANGULAR_LIST],
  ['orders.state.ts', ANGULAR_LIST],
  ['orders.stub.ts', ANGULAR_LIST],
  ['orders.stories.ts', ANGULAR_LIST],
  ['orders.action.ts', ACTION_LIST],
  ['orders.actions.ts', ACTION_LIST],
  ['orders.spec.ts', TEST_LIST],
  ['orders.test.ts', TEST_LIST],
  ['orders.spec.js', TEST_LIST],
  ['orders.e2e.ts', BASE_LIST],
  ['orders.tsx', BASE_LIST]
];

// Config blocks replace the options of one rule, so every list has to repeat the entries below it.
describe('FEATURE: no-restricted-syntax over all presets', () => {
  describe('GIVEN the presets typescript, angular and vitest in one config', () => {
    it.each(LISTS)('WHEN angular stands before vitest THEN %s keeps its full list', async (file, list) => {
      const config = await calculatedConfig(angularFirst, file);

      expect(config.rules?.['no-restricted-syntax']).toStrictEqual([2, ...list]);
    });

    it.each(LISTS)('WHEN vitest stands before angular THEN %s keeps its full list', async (file, list) => {
      const config = await calculatedConfig(vitestFirst, file);

      expect(config.rules?.['no-restricted-syntax']).toStrictEqual([2, ...list]);
    });
  });
});
