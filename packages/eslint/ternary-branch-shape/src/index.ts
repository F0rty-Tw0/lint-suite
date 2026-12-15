import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import ternaryBranchShapeRule from './rule/ternary-branch-shape.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'ternary-branch-shape': ternaryBranchShapeRule };

/**
 * ESLint plugin providing `ternary-branch-shape`: reports a ternary branch that is not a name, literal, template literal,
 * unary literal, or plain member access.
 *
 * Rules:
 * - `ternary-branch-shape`: require ternary branches to hold only names, literals, or plain member access.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { ternaryBranchShapeRule };

export default plugin;
