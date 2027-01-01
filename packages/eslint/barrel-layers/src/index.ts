import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import barrelLayersRule from './rule/barrel-layers.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'barrel-layers': barrelLayersRule };

/**
 * ESLint plugin providing `barrel-layers`: follows each imported name through the barrels to the file that declares it, and
 * judges that file with the policies of `boundaries/dependencies`.
 *
 * Rules:
 * - `barrel-layers`: no import reaches a forbidden layer through a barrel.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { barrelLayersRule };

export default plugin;
