import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import noUnstyledClassesRule from './rule/no-unstyled-classes.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'no-unstyled-classes': noUnstyledClassesRule };

/**
 * ESLint plugin providing `no-unstyled-classes`: reports static class names in Angular HTML templates that no component, linked,
 * or configured global stylesheet selects.
 *
 * Rules:
 * - `no-unstyled-classes`: disallow template class names that no stylesheet of the component selects.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { noUnstyledClassesRule };

export default plugin;
