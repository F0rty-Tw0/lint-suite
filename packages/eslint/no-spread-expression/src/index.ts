import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import noSpreadExpressionRule from './rule/no-spread-expression.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'no-spread-expression': noSpreadExpressionRule };

/**
 * ESLint plugin providing `no-spread-expression`: reports a spread argument that is an inline expression
 * instead of a name or member access.
 *
 * Rules:
 * - `no-spread-expression`: require a spread argument to be an identifier or member access.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { noSpreadExpressionRule };

export default plugin;
