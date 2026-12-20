import { defineConfig } from 'eslint/config';

import { baseConfig } from '../../eslint.config.base.ts';

const config = defineConfig(
  baseConfig,
  {
    // Preset files are rule tables; naming every option literal would scatter each table across constants.
    name: 'lint-suite/preset-files',
    files: ['src/*.ts', 'src/lib/*.ts'],
    ignores: ['**/*.spec.ts'],
    rules: {
      'local/no-nested-object-value': 'off'
    }
  },
  {
    // A required peer of stylelint-config-recess-order: declared here so that consumers get the version tested here.
    name: 'lint-suite/peers-of-presets',
    files: ['package.json'],
    rules: {
      'modular-boundaries/dependency-checks': ['error', { ignoredDependencies: ['stylelint-order'] }]
    }
  }
);

export default config;
