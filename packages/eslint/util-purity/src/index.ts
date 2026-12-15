import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import utilPurityRule from './rule/util-purity.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'util-purity': utilPurityRule };

/**
 * ESLint plugin providing `util-purity`: reports I/O, ambient state, nondeterminism, side-effecting calls,
 * and module-level mutable state in `utils/*.util.ts` files.
 *
 * Rules:
 * - `util-purity`: disallow impure, I/O-touching, or nondeterministic code inside `*.util.ts` files.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { utilPurityRule };

export default plugin;
