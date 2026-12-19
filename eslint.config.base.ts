import { defineConfig, globalIgnores } from 'eslint/config';

import { recommended, vitest } from './packages/lint-suite/src/eslint.ts';

// Lint targets run with `node --conditions=development` (nx.json) so the presets load rule sources.
export const baseConfig = defineConfig(recommended, vitest, globalIgnores(['**/dist/**', '**/test/fixtures/**'], 'base/ignores'));
