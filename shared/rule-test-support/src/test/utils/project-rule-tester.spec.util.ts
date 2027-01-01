import type { Linter, RuleTester } from 'eslint';

import { LINTER_LANGUAGE_OPTIONS_STUB } from '../stubs/linter-config.stub.ts';
import { ruleTesterOf } from './rule-tester.spec.util.ts';

export const projectRuleTester = (directory: string): RuleTester => {
  const parserOptions = { projectService: true, tsconfigRootDir: directory };
  const languageOptions: Linter.LanguageOptions = {
    ...LINTER_LANGUAGE_OPTIONS_STUB,
    parserOptions
  };

  return ruleTesterOf(languageOptions);
};
