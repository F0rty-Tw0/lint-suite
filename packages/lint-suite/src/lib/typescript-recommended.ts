import js from '@eslint/js';
import { TS_FILES } from '@lint-suite/rule-internals/common/file-globs.const.ts';
import { defineConfig } from 'eslint/config';
import importPluginX from 'eslint-plugin-import-x';
import tseslint from 'typescript-eslint';

export const typescriptRecommended = defineConfig([
  {
    files: TS_FILES,
    extends: [
      importPluginX.flatConfigs.typescript,
      js.configs.recommended,
      ...tseslint.configs.recommended,
      {
        languageOptions: { parserOptions: { tsconfigRootDir: process.cwd() } }
      },
      { rules: { '@typescript-eslint/adjacent-overload-signatures': 'error' } }
    ]
  }
]);
