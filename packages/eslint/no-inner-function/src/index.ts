import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import noInnerFunctionRule from './rule/no-inner-function.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'no-inner-function': noInnerFunctionRule };

/**
 * ESLint plugin providing `no-inner-function`: reports a named function inside another function that can stand outside.
 *
 * Rules:
 * - `no-inner-function`: a named inner function that uses nothing from outside, or only values it can take as arguments,
 *   moves out.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { noInnerFunctionRule };

export default plugin;
