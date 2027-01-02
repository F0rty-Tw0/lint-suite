import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import layerPackagesRule from './rule/layer-packages.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'layer-packages': layerPackagesRule };

/**
 * ESLint plugin providing `layer-packages`: says which layer folder, or which file, may import a name of an npm package.
 *
 * Rules:
 * - `layer-packages`: a name such as `Router`, `Store` or `FastifyRequest` is imported only where its list allows it.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { layerPackagesRule };

export default plugin;
