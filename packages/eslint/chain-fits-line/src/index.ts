import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import chainFitsLineRule from './rule/chain-fits-line.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'chain-fits-line': chainFitsLineRule };

/**
 * ESLint plugin providing `chain-fits-line`: reports a member-call chain whose call properties do not all stay on one line.
 *
 * Rules:
 * - `chain-fits-line`: require every call in a member call chain to keep its property on the same line.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { chainFitsLineRule };

export default plugin;
