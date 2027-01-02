import { ruleTesterOf } from '@lint-suite/rule-test-support/utils/rule-tester.spec.util.ts';
import type { Linter, RuleTester } from 'eslint';

import { injectedCase, resultCase, validCase } from './test/utils/call-read-case.spec.util.ts';
import { rule } from './test/utils/rule-under-test.spec.util.ts';

// Without a parser ESLint uses its own one, which knows no types.
const languageOptions: Linter.LanguageOptions = { ecmaVersion: 'latest', sourceType: 'module' };
const ruleTester = ruleTesterOf(languageOptions);

const inJavaScript = <TCase extends RuleTester.ValidTestCase>(testCase: TCase): TCase => {
  const named = { ...testCase, filename: 'page.js' };

  return named;
};

const valid: RuleTester.ValidTestCase[] = [
  validCase('accepts a call without arguments', 'use(getData().name);'),
  validCase('accepts a method call', 'getItems(id).map(draw);'),
  validCase('accepts an optional method in parentheses', '(find(id)?.run)();')
];

const invalid: RuleTester.InvalidTestCase[] = [
  resultCase('reports a call with an argument', 'use(find(id)?.title);', 'find(id)', 'title'),
  resultCase('reports a chain in parentheses', 'use((list?.find(id)).title);', 'list?.find(id)', 'title'),
  injectedCase(
    'reports a method call on `inject()`',
    "import { inject } from '@angular/core'; inject(Device).run();",
    'inject(Device)',
    'run'
  )
];

ruleTester.run('call-result-name: JavaScript', rule, {
  valid: valid.map(inJavaScript),
  invalid: invalid.map(inJavaScript)
});
