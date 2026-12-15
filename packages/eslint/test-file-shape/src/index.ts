import type { ESLint } from 'eslint';

import manifest from '../package.json' with { type: 'json' };
import testFileShapeRule from './rule/test-file-shape.ts';

const meta = { name: manifest.name, version: manifest.version };
const rules = { 'test-file-shape': testFileShapeRule };

/**
 * ESLint plugin providing `test-file-shape`: reports stubs, mocks, fixtures, and test utilities outside their expected paths,
 * and stub or mock exports with the wrong name or type.
 *
 * Rules:
 * - `test-file-shape`: restrict test-support file shapes and enforce naming and typing on stub and mock exports.
 */
const plugin: ESLint.Plugin = { meta };

Object.assign(plugin, { rules });

export { testFileShapeRule };

export default plugin;
