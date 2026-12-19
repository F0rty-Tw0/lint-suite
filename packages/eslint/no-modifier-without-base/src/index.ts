import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import noModifierWithoutBaseRule from './rule/no-modifier-without-base.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'no-modifier-without-base': noModifierWithoutBaseRule };

/**
 * ESLint plugin providing `no-modifier-without-base`: reports BEM modifier classes in Angular HTML templates on elements that
 * lack the base class.
 *
 * Rules:
 * - `no-modifier-without-base`: disallow a BEM modifier class on an element without its base class.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { noModifierWithoutBaseRule };

export default plugin;
