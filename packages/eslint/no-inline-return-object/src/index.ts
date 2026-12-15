import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import noInlineReturnObjectRule from './rule/no-inline-return-object.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'no-inline-return-object': noInlineReturnObjectRule };

/**
 * ESLint plugin providing `no-inline-return-object`: reports an object literal returned directly from a `return` statement
 * or an expression-bodied arrow function.
 *
 * Rules:
 * - `no-inline-return-object`: require a returned object literal to be named as a constant first.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { noInlineReturnObjectRule };

export default plugin;
