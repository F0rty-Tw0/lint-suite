import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import typePlacementRule from './rule/type-placement.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'type-placement': typePlacementRule };

/**
 * ESLint plugin providing `type-placement`: reports exported types outside `common/*.type.ts`, runtime values in `*.type.ts`,
 * non-const exports from `*.const.ts`, and type-only imports from a module that is neither a type module nor the public API
 * of a slice.
 *
 * Rules:
 * - `type-placement`: require types in `common/*.type.ts`, only types in `*.type.ts`, only consts in `*.const.ts`, and type-only
 *   imports from type modules or the public API of a slice, `<slice>/api/index.ts`.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { typePlacementRule };

export default plugin;
