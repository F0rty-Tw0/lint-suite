import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    name: 'rule-docs',
    root: import.meta.dirname,
    watch: false,
    // The example linter changes the working directory, which worker threads cannot.
    pool: 'forks',
    include: ['src/**/*.spec.ts'],
    exclude: ['**/fixtures/**'],
    testTimeout: 120_000,
    hookTimeout: 120_000
  }
});
