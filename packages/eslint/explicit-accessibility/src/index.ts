import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import explicitAccessibilityRule from './rule/explicit-accessibility.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'explicit-accessibility': explicitAccessibilityRule };

/**
 * ESLint plugin providing `explicit-accessibility`: reports TypeScript class members
 * that do not state `public`, `private`, or `protected`.
 *
 * Rules:
 * - `explicit-accessibility`: require explicit accessibility modifiers on class members.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { explicitAccessibilityRule };

export default plugin;
