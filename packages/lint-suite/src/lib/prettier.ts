import { defineConfig } from 'eslint/config';
import eslintConfigPrettier from 'eslint-config-prettier';

/**
 * Turns off every ESLint rule that conflicts with Prettier formatting; place it last.
 *
 * Extends: [eslint-config-prettier](https://github.com/prettier/eslint-config-prettier#readme) (upstream rules not listed).
 */
export const prettier = defineConfig([eslintConfigPrettier]);
