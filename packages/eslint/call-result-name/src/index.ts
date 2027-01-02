import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import callResultNameRule from './rule/call-result-name.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'call-result-name': callResultNameRule };

/**
 * ESLint plugin providing `call-result-name`: reports a property that is read directly from the result of a call.
 *
 * Rules:
 * - `call-result-name`: the result of a call gets a name before a property is read from it, and the result of `inject()` also
 *   before a method is called on it. Reads of Angular signals are allowed.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { callResultNameRule };

export default plugin;
