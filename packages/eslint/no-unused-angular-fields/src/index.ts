import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import noUnusedAngularFieldsRule from './rule/rule/no-unused-angular-fields.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'no-unused-angular-fields': noUnusedAngularFieldsRule };

/**
 * ESLint plugin providing `no-unused-angular-fields`: reports instance fields and methods of Angular components and directives
 * that nothing reads from TypeScript, templates, or host metadata.
 *
 * Rules:
 * - `no-unused-angular-fields`: disallow unread instance fields and methods in Angular components and directives.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { noUnusedAngularFieldsRule };

export default plugin;
