import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import noUnusedExportsRule from './rule/no-unused-exports.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'no-unused-exports': noUnusedExportsRule };

/**
 * ESLint plugin providing `no-unused-exports`: reports exported names and export-only modules
 * that no file in the TypeScript program imports.
 *
 * Rules:
 * - `no-unused-exports`: disallow exports that no other file in the TypeScript program imports.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { noUnusedExportsRule };

export default plugin;
