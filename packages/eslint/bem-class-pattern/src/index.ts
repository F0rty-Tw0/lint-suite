import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import bemClassPatternRule from './rule/bem-class-pattern.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'bem-class-pattern': bemClassPatternRule };

/**
 * ESLint plugin providing `bem-class-pattern`: reports class names in Angular HTML templates that look like BEM but do not
 * match `block__element--modifier`.
 *
 * Rules:
 * - `bem-class-pattern`: enforce at most one element and one modifier in a BEM class name.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { bemClassPatternRule };

export default plugin;
