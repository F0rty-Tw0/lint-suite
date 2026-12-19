import { defineConfig } from 'eslint/config';

import { sharedPackageConfig } from '../../eslint.config.dogfood.ts';

const config = defineConfig(sharedPackageConfig, {
  // These files are tables; naming every nested value would scatter each table across constants.
  name: 'rule-docs/page-tables',
  files: ['src/pages/*.const.ts'],
  rules: {
    'local/no-nested-object-value': 'off'
  }
});

export default config;
