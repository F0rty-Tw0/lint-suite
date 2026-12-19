import { defineConfig } from 'eslint/config';

import { baseConfig } from '../../../eslint.config.base.ts';

// The `typescript` key of the `import/resolver` setting in src/lib/boundaries.ts loads it by name.
const ignoredDependencies = ['eslint-import-resolver-typescript'];

const config = defineConfig(
  baseConfig,
  {
    // Preset files are rule tables; naming every option literal would scatter each table across constants.
    name: 'oxlint-config/preset-files',
    files: ['src/lib/*.ts'],
    ignores: ['**/*.spec.ts'],
    rules: {
      'local/no-nested-object-value': 'off'
    }
  },
  {
    name: 'oxlint-config/dependency-checks',
    files: ['package.json'],
    rules: {
      'modular-boundaries/dependency-checks': ['error', { ignoredDependencies }]
    }
  }
);

export default config;
