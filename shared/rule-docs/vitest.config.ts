import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    name: 'rule-docs',
    root: import.meta.dirname,
    watch: false,
    include: ['src/**/*.spec.ts'],
    exclude: ['**/fixtures/**'],
    testTimeout: 30_000
  }
});
