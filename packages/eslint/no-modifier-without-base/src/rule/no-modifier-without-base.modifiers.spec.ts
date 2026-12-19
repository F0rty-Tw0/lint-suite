import type { RuleTester } from 'eslint';

import {
  missingBaseError,
  rule,
  ruleName,
  ruleTester
} from './test/utils/rule-under-test.spec.util.ts';

const tableError = missingBaseError('table--big', 'table');
const rowError = missingBaseError('table__row--active', 'table__row');
const stackedError = missingBaseError('table--big--wide', 'table');
const hyphenatedError = missingBaseError(
  'my-table__row--is-open',
  'my-table__row'
);
const nestedElementError = missingBaseError('a__b__c--d', 'a__b__c');
const messageError: RuleTester.TestCaseError = {
  message:
    "Class 'table__row--active' is a modifier, but its base class 'table__row' is missing on this element."
};

const valid: RuleTester.ValidTestCase[] = [
  {
    name: 'accepts a block without a modifier',
    code: '<div class="table"></div>'
  },
  {
    name: 'accepts an element without a modifier',
    code: '<div class="table__row"></div>'
  },
  {
    name: 'accepts a hyphenated block',
    code: '<div class="table-row"></div>'
  },
  {
    name: 'accepts a single-underscore modifier',
    code: '<div class="table_active"></div>'
  },
  {
    name: 'accepts an element after a modifier',
    code: '<div class="table--big__cell"></div>'
  },
  {
    name: 'accepts a name that starts with the modifier separator',
    code: '<div class="--x"></div>'
  },
  {
    name: 'accepts a name that ends with the modifier separator',
    code: '<div class="table--"></div>'
  },
  {
    name: 'accepts an arbitrary value holding a custom property',
    code: '<div class="bg-[--x]"></div>'
  },
  {
    name: 'accepts an arbitrary value holding a var call',
    code: '<div class="bg-[var(--x)]"></div>'
  },
  {
    name: 'accepts an arbitrary property',
    code: '<div class="[--gap:1px]"></div>'
  },
  {
    name: 'accepts a modifier beside its base',
    code: '<div class="table__row--active table__row"></div>'
  },
  {
    name: 'accepts stacked modifiers beside their base',
    code: '<div class="table table--big--wide"></div>'
  },
  {
    name: 'accepts an element without classes',
    code: '<div id="table--big"></div>'
  }
];

const invalid: RuleTester.InvalidTestCase[] = [
  {
    name: 'reports a block modifier',
    code: '<div class="table--big"></div>',
    errors: [tableError]
  },
  {
    name: 'reports an element modifier',
    code: '<div class="table__row--active"></div>',
    errors: [rowError]
  },
  {
    name: 'reports an element modifier beside its block only',
    code: '<div class="table table__row--active"></div>',
    errors: [rowError]
  },
  {
    name: 'takes everything before the first separator as the base',
    code: '<div class="table--big--wide"></div>',
    errors: [stackedError]
  },
  {
    name: 'reports stacked modifiers when only the shorter modifier is present',
    code: '<div class="table--big table--big--wide"></div>',
    errors: [tableError, stackedError]
  },
  {
    name: 'reads hyphenated words in every part',
    code: '<div class="my-table__row--is-open"></div>',
    errors: [hyphenatedError]
  },
  {
    name: 'reads nested elements',
    code: '<div class="a__b__c--d"></div>',
    errors: [nestedElementError]
  },
  {
    name: 'names the modifier and the missing base in the message',
    code: '<tr class="table__row--active"></tr>',
    errors: [messageError]
  }
];

ruleTester.run(ruleName, rule, { valid, invalid });
