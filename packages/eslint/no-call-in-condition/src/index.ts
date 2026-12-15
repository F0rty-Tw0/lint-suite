import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import noCallInConditionRule from './rule/no-call-in-condition.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'no-call-in-condition': noCallInConditionRule };

/**
 * ESLint plugin providing `no-call-in-condition`: reports a non-predicate function call inside an `if` condition,
 * or in a boolean const that feeds one.
 *
 * Rules:
 * - `no-call-in-condition`: disallow a function call inside an `if` condition or a boolean const that feeds one.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { noCallInConditionRule };

export default plugin;
