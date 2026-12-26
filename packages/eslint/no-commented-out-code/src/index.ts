import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import noCommentedOutCodeRule from './rule/no-commented-out-code.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'no-commented-out-code': noCommentedOutCodeRule };

/**
 * ESLint plugin providing `no-commented-out-code`: reports a comment that holds code, in TypeScript files and in Angular
 * templates.
 *
 * Rules:
 * - `no-commented-out-code`: no comment that holds statements or template markup.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { noCommentedOutCodeRule };

export default plugin;
