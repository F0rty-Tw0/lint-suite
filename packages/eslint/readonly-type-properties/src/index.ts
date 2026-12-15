import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import readonlyTypePropertiesRule from './rule/readonly-type-properties.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'readonly-type-properties': readonlyTypePropertiesRule };

/**
 * ESLint plugin providing `readonly-type-properties`: reports primitive-typed type and interface properties without `readonly`,
 * and readonly array types not written as `T[]`.
 *
 * Rules:
 * - `readonly-type-properties`: require `readonly` on primitive-typed properties and array types written as `T[]`.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { readonlyTypePropertiesRule };

export default plugin;
