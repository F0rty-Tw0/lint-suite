import { ruleTesterOf } from '@lint-suite/rule-test-support/utils/rule-tester.spec.util.ts';
import type { Linter, RuleTester } from 'eslint';

import { movable, validCase, withArguments } from './test/utils/inner-function-case.spec.util.ts';
import { rule } from './test/utils/rule-under-test.spec.util.ts';

// Without a parser ESLint uses its own one, which knows no types.
const languageOptions: Linter.LanguageOptions = { ecmaVersion: 'latest', sourceType: 'module' };
const ruleTester = ruleTesterOf(languageOptions);

const valid: RuleTester.ValidTestCase[] = [
  validCase(
    'accepts 3 parameters with 2 outer values',
    'function run(x, y) { const sum = (a, b, c) => a + b + c + x + y; return sum(1, 2, 3); }'
  ),
  validCase(
    'accepts a parameter that a `var` declares again',
    'function run(rate) { var rate; const price = (n) => n * rate; return price(2); }'
  ),
  validCase(
    'accepts a parameter that a `var` gives another value',
    'function run(rate) { var rate = 2; const price = (n) => n * rate; return price(2); }'
  ),
  validCase('accepts a class of the function', 'function run() { class Order {} const make = () => new Order(); return make(); }')
];

const invalid: RuleTester.InvalidTestCase[] = [
  movable('reports an arrow', 'function run() { const double = (n) => n * 2; return double(1); }', 'const double'),
  withArguments(
    'reports a parameter',
    'function run(rate) { const price = (n) => n * rate; return price(1); }',
    'const price',
    "'rate'"
  )
];

ruleTester.run('no-inner-function: JavaScript', rule, { valid, invalid });
