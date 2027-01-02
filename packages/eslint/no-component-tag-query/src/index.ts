import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import noComponentTagQueryRule from './rule/no-component-tag-query.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'no-component-tag-query': noComponentTagQueryRule };

/**
 * ESLint plugin providing `no-component-tag-query`: reports a DOM query that finds another component by its tag.
 *
 * Rules:
 * - `no-component-tag-query`: `querySelector('app-menu select')` and its siblings name no custom element.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { noComponentTagQueryRule };

export default plugin;
