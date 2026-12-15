import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import maxConditionOperandsRule from './rule/max-condition-operands.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'max-condition-operands': maxConditionOperandsRule };

/**
 * ESLint plugin providing `max-condition-operands`: reports an `if` condition with too many logical operands.
 *
 * Rules:
 * - `max-condition-operands`: limit the number of operands in an `if` condition.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { maxConditionOperandsRule };

export default plugin;
