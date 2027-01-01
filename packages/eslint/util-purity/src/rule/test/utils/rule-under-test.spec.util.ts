import assert from 'node:assert/strict';

import { ruleTesterOf } from '@lint-suite/rule-test-support/utils/rule-tester.spec.util.ts';
import type { ESLint } from 'eslint';

import plugin from '../../../index.ts';

const pluginRule = plugin.rules?.['util-purity'];

assert.ok(pluginRule);

const rule: NonNullable<ESLint.Plugin['rules']>[string] = pluginRule;

export { rule };

export const ruleName = 'util-purity/util-purity';

export const ruleTester = ruleTesterOf();
