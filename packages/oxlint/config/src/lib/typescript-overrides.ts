import { ACTION_FILES, SPEC_FILES, STUB_FILES } from '@lint-suite/rule-internals/common/file-globs.const.ts';
import { TEST_CODE_FILES } from '@lint-suite/rule-internals/common/test-folder.const.ts';
import type { OxlintConfig } from 'oxlint';

export const typescriptOverrides: OxlintConfig = {
  overrides: [
    {
      files: SPEC_FILES,
      rules: { 'eslint/no-empty-function': 'off' }
    },
    {
      files: ACTION_FILES,
      rules: {
        'typescript/no-extraneous-class': 'off',
        'typescript/no-namespace': 'off',
        'typescript/parameter-properties': 'off'
      }
    },
    { files: STUB_FILES, rules: { 'typescript/no-inferrable-types': 'off' } },
    {
      files: TEST_CODE_FILES,
      rules: {
        'local/call-result-name': 'off',
        'local/named-callback': 'off',
        'local/no-inner-function': 'off'
      }
    }
  ]
};
