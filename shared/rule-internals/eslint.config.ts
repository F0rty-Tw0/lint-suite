import { defineConfig } from 'eslint/config';

import { baseConfig, packageEntryPoints } from '../../eslint.config.base.ts';

const config = defineConfig(baseConfig, {
  name: 'rule-internals/entry-points',
  files: ['**/*.ts'],
  rules: {
    // Other packages import the utils directly, and the rule only sees importers in this package's own tsconfig.
    'local/no-unused-exports': ['error', { entryPoints: [...packageEntryPoints, '**/src/utils/*.ts'] }]
  }
});

export default config;
