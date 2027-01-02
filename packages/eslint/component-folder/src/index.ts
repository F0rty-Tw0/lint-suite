import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import componentFolderRule from './rule/component-folder.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'component-folder': componentFolderRule };

/**
 * ESLint plugin providing `component-folder`: reports a component with a template or style file of its own that shares its
 * folder with another one, or whose folder has another name than its file.
 *
 * Rules:
 * - `component-folder`: a component with files of its own has a folder of its own, named after its file.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { componentFolderRule };

export default plugin;
