import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import noNestedObjectValueRule from './rule/no-nested-object-value.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'no-nested-object-value': noNestedObjectValueRule };

/**
 * ESLint plugin providing `no-nested-object-value`: reports a nested object, array of objects, conditional, or chained call
 * used as an object property value.
 *
 * Rules:
 * - `no-nested-object-value`: require a complex property value to be named as a constant first.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { noNestedObjectValueRule };

export default plugin;
