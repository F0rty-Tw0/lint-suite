import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import specBesideModuleRule from './rule/spec-beside-module.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'spec-beside-module': specBesideModuleRule };

/**
 * ESLint plugin providing `spec-beside-module`: reports a source file with a class or a function that has no spec file in its
 * folder. Outside `domain-logic` and `utils`, only a file that decides something needs one.
 *
 * Rules:
 * - `spec-beside-module`: `order.ts` has an `order.spec.ts` or an `order.<part>.spec.ts` beside it.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { specBesideModuleRule };

export default plugin;
