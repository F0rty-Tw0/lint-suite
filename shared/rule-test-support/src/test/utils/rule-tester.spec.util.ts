import { RuleTester } from 'eslint';
import type { Linter } from 'eslint';
import { describe, test } from 'vitest';

import { LINTER_LANGUAGE_OPTIONS_STUB } from '../stubs/linter-config.stub.ts';

// ESLint looks for global functions, which Vitest does not set here.
RuleTester.describe = describe;
RuleTester.it = test;
RuleTester.itOnly = test.only;

/** A tester that reports each case to Vitest, for TypeScript unless `languageOptions` say otherwise. */
export const ruleTesterOf = (languageOptions: Linter.LanguageOptions = LINTER_LANGUAGE_OPTIONS_STUB): RuleTester => {
  return new RuleTester({ languageOptions });
};
