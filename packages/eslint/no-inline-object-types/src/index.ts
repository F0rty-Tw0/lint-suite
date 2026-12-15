import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import noInlineObjectTypesRule from './rule/no-inline-object-types.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'no-inline-object-types': noInlineObjectTypesRule };

/**
 * ESLint plugin providing `no-inline-object-types`: reports an inline object type literal that is not the body of a named type alias.
 *
 * Rules:
 * - `no-inline-object-types`: require every object type literal to be the body of a named type alias.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { noInlineObjectTypesRule };

export default plugin;
