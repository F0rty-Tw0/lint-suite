import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import chainReceiverNameRule from './rule/chain-receiver-name.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'chain-receiver-name': chainReceiverNameRule };

/**
 * ESLint plugin providing `chain-receiver-name`: reports a property access or call chain that starts from an inline expression
 * instead of a name.
 *
 * Rules:
 * - `chain-receiver-name`: require a call chain to start from a name, not an inline expression.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { chainReceiverNameRule };

export default plugin;
