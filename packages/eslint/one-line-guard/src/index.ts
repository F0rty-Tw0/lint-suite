import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import oneLineGuardRule from './rule/one-line-guard.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'one-line-guard': oneLineGuardRule };

/**
 * ESLint plugin providing `one-line-guard`: reports a braced `if` with a single `return`, `throw`, `continue`, or `break`
 * that would fit on one line without braces.
 *
 * Rules:
 * - `one-line-guard`: require a lone guard to drop its braces when the whole `if` statement fits on one line.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { oneLineGuardRule };

export default plugin;
