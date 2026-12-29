import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import namedCallbackRule from './rule/named-callback.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'named-callback': namedCallbackRule };

/**
 * ESLint plugin providing `named-callback`: reports a function passed directly as an argument when its body has more than one
 * statement.
 *
 * Rules:
 * - `named-callback`: `list.map(double)` instead of `list.map((n) => { ...; return ...; })`.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { namedCallbackRule };

export default plugin;
