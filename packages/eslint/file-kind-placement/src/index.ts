import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import fileKindPlacementRule from './rule/file-kind-placement.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'file-kind-placement': fileKindPlacementRule };

/**
 * ESLint plugin providing `file-kind-placement`: compares the kind in a file name, such as `.guard` in `order.guard.ts`,
 * with the layer folder that holds the file.
 *
 * Rules:
 * - `file-kind-placement`: a file kind sits in its layer folder, a `.guard.ts` file in `feature/` for example. With
 *   the option `filesWithoutLayer`, every file below `src/` needs a layer folder, except the public API of a slice,
 *   `<slice>/api/index.ts`.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { fileKindPlacementRule };

export default plugin;
