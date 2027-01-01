import assert from 'node:assert/strict';

import { ruleTesterOf } from '@lint-suite/rule-test-support/utils/rule-tester.spec.util.ts';
import type { ESLint } from 'eslint';

import plugin from '../../../index.ts';

const pluginRule = plugin.rules?.['no-public-writable-signal'];

assert.ok(pluginRule);

export const rule: NonNullable<ESLint.Plugin['rules']>[string] = pluginRule;

export const ruleTester = ruleTesterOf();
