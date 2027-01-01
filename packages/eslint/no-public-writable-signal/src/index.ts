import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import noPublicWritableSignalRule from './rule/no-public-writable-signal.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'no-public-writable-signal': noPublicWritableSignalRule };

/**
 * ESLint plugin providing `no-public-writable-signal`: reports a writable signal or resource that an Angular service hands out,
 * as a public field or from a public getter or method.
 *
 * Rules:
 * - `no-public-writable-signal`: a service keeps its writable signals private and hands out `asReadonly()`.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { noPublicWritableSignalRule };

export default plugin;
