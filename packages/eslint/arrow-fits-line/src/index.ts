import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import arrowFitsLineRule from './rule/arrow-fits-line.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'arrow-fits-line': arrowFitsLineRule };

/**
 * ESLint plugin providing `arrow-fits-line`: reports an expression-bodied arrow function whose body spans more than one line,
 * and fixes it by adding a block with an explicit `return`.
 *
 * Rules:
 * - `arrow-fits-line`: require an expression-bodied arrow function to fit on one line.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { arrowFitsLineRule };

export default plugin;
