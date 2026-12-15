import { defineConfig } from 'eslint/config';

import { dogfoodConfig } from '../../eslint.config.dogfood.ts';

// src/stylelint.ts resolves each preset through import.meta.resolve with a variable specifier.
const ignoredDependencies = [
  'stylelint-config-recess-order',
  'stylelint-config-standard',
  'stylelint-config-standard-scss'
];

const config = defineConfig(
  dogfoodConfig,
  {
    // Preset files are rule tables; naming every option literal would scatter each table across constants.
    name: 'lint-suite/preset-files',
    files: ['src/*.ts', 'src/lib/*.ts', 'eslint.config.ts'],
    ignores: ['**/*.spec.ts'],
    rules: {
      'local/no-nested-object-value': 'off'
    }
  },
  {
    name: 'lint-suite/dependency-checks',
    files: ['package.json'],
    rules: {
      'modular-boundaries/dependency-checks': ['error', { ignoredDependencies }]
    }
  }
);

export default config;
