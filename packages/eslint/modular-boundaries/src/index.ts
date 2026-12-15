import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import { dependencyChecksRule } from './rule/dependency-checks.ts';
import modularBoundariesRule from './rule/modular-boundaries.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = {
  'modular-boundaries': modularBoundariesRule,
  'dependency-checks': dependencyChecksRule
};

/**
 * ESLint plugin providing `modular-boundaries` and `dependency-checks`: reports imports that break tag-based dependency
 * constraints between workspace projects, and `package.json` dependencies out of step with a project's imports.
 *
 * Rules:
 * - `modular-boundaries`: enforce dependency constraints between workspace projects by tag, without Nx.
 * - `dependency-checks`: keep a project's `package.json` dependencies in step with its imports, installs and catalogs.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { dependencyChecksRule, modularBoundariesRule };

export default plugin;
