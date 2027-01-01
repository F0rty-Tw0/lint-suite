import { JS_FILES, TS_FILES } from '@lint-suite/rule-internals/common/file-globs.const.ts';
import stylistic from '@stylistic/eslint-plugin';
import { defineConfig } from 'eslint/config';
import importPluginX from 'eslint-plugin-import-x';

export const baseRecommended = defineConfig([
  {
    files: [...JS_FILES, ...TS_FILES],
    extends: [importPluginX.flatConfigs.recommended]
  },
  {
    files: [...JS_FILES, ...TS_FILES],
    extends: [stylistic.configs.recommended]
  }
]);
