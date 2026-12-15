import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import { dependencyChecksRule } from './rule/dependency-checks.ts';
import modularBoundariesRule from './rule/modular-boundaries.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = {
  'modular-boundaries': modularBoundariesRule,
  'dependency-checks': dependencyChecksRule
};
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { dependencyChecksRule, modularBoundariesRule };

export default plugin;
