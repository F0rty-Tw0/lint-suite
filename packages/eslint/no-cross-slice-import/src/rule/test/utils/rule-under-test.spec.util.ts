import assert from 'node:assert/strict';
import { join } from 'node:path';

import { ruleTesterOf } from '@lint-suite/rule-test-support/utils/rule-tester.spec.util.ts';
import type { ESLint } from 'eslint';

import plugin from '../../../index.ts';

const pluginRule = plugin.rules?.['no-cross-slice-import'];

assert.ok(pluginRule);

export const rule: NonNullable<ESLint.Plugin['rules']>[string] = pluginRule;

export const ruleTester = ruleTesterOf();

export const fixtureFile = (path: string): string => join(import.meta.dirname, '../fixtures', path);
