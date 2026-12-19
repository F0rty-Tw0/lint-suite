import { defineConfig, globalIgnores } from 'eslint/config';
import { createTypeScriptImportResolver, defaultConditionNames } from 'eslint-import-resolver-typescript';

import { recommended, vitest } from './packages/lint-suite/src/eslint.ts';

export const packageEntryPoints = [
  '**/src/*.ts',
  '**/index.ts',
  '**/*.config.ts',
  '**/*.spec.ts',
  '**/*.spec.util.ts',
  '**/*.stub.ts',
  '**/*.d.ts'
];

const developmentResolver = createTypeScriptImportResolver({
  alwaysTryTypes: true,
  conditionNames: ['development', ...defaultConditionNames]
});

// Lint targets run with `node --conditions=development` (nx.json) so the presets load rule sources; imports resolve the same way.
export const baseConfig = defineConfig(recommended, vitest, globalIgnores(['**/dist/**', '**/test/fixtures/**'], 'base/ignores'), {
  name: 'base/repo-style',
  files: ['**/*.ts'],
  settings: {
    'import-x/resolver-next': [developmentResolver]
  },
  rules: {
    'local/no-unused-exports': ['error', { entryPoints: packageEntryPoints }]
  }
});
