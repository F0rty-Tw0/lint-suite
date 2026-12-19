import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import noWeakOptionalExpectRule from './rule/no-weak-optional-expect.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'no-weak-optional-expect': noWeakOptionalExpectRule };

/**
 * ESLint plugin providing `no-weak-optional-expect`: reports an optional chain inside `expect()` when the matcher also
 * passes on a missing value.
 *
 * Rules:
 * - `no-weak-optional-expect`: no `expect(a?.b)` with a matcher that also passes when `a` is missing.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { noWeakOptionalExpectRule };

export default plugin;
