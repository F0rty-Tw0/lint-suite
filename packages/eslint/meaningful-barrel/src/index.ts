import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import meaningfulBarrelRule from './rule/meaningful-barrel.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'meaningful-barrel': meaningfulBarrelRule };

/**
 * ESLint plugin providing `meaningful-barrel`: reports an `index.ts` barrel that hides nothing. The root barrel of a project
 * or package and the public API of a slice, `<slice>/api/index.ts`, are always allowed.
 *
 * Rules:
 * - `meaningful-barrel`: a barrel gathers two or more files and names what it exports.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { meaningfulBarrelRule };

export default plugin;
