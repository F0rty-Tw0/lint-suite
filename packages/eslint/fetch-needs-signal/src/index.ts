import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import fetchNeedsSignalRule from './rule/fetch-needs-signal.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'fetch-needs-signal': fetchNeedsSignalRule };

/**
 * ESLint plugin providing `fetch-needs-signal`: reports a `fetch()` call without a `signal`, because such a request can
 * hang.
 *
 * Rules:
 * - `fetch-needs-signal`: `fetch()` gets a `signal`, such as `AbortSignal.timeout(5000)`.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { fetchNeedsSignalRule };

export default plugin;
