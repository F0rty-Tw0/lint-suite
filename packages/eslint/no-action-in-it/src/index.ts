import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import noActionInItRule from './rule/no-action-in-it.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'no-action-in-it': noActionInItRule };

/**
 * ESLint plugin providing `no-action-in-it`: reports an action directly inside a Vitest `it` or `test` block.
 *
 * Rules:
 * - `no-action-in-it`: an `it` or `test` block only asserts; the action runs before it.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { noActionInItRule };

export default plugin;
