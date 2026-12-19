import { defineConfig } from 'eslint/config';

import { dogfoodConfig } from '../../eslint.config.dogfood.ts';

const config = defineConfig(
  dogfoodConfig,
  {
    // These files are tables; naming every nested value would scatter each table across constants.
    name: 'rule-docs/tables',
    files: ['src/pages/*.const.ts', 'src/examples/*/*.ts'],
    rules: {
      'local/no-nested-object-value': 'off'
    }
  },
  {
    // One entry per rule, so the length of a file says nothing about its complexity.
    name: 'rule-docs/example-length',
    files: ['src/examples/**/*.ts'],
    rules: {
      'max-lines': 'off'
    }
  }
);

export default config;
