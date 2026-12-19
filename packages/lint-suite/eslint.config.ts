import { defineConfig } from 'eslint/config';

import { baseConfig } from '../../eslint.config.base.ts';

const config = defineConfig(baseConfig, {
  // Preset files are rule tables; naming every option literal would scatter each table across constants.
  name: 'lint-suite/preset-files',
  files: ['src/*.ts', 'src/lib/*.ts', 'eslint.config.ts'],
  ignores: ['**/*.spec.ts'],
  rules: {
    'local/no-nested-object-value': 'off'
  }
});

export default config;
