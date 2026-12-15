import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import noGroupedConditionRule from './rule/no-grouped-condition.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'no-grouped-condition': noGroupedConditionRule };

/**
 * ESLint plugin providing `no-grouped-condition`: reports a mixed `&&` / `||` group inside an `if` or `const` condition
 * that should be named first.
 *
 * Rules:
 * - `no-grouped-condition`: require a mixed-operator group inside a logical condition to be hoisted into a named const.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { noGroupedConditionRule };

export default plugin;
