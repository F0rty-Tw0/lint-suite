import type { RuleTester } from 'eslint';

import {
  rule,
  ruleName,
  ruleTester,
  unexpectedClassError
} from './test/utils/rule-under-test.spec.util.ts';

const matchingNames = [
  'table__row',
  'table--big',
  'table__row--is-open',
  '_-table__row',
  'u-table__row',
  'mdi--home'
];
const namesWithoutSeparator = ['table', 'mb-sm', '-mt-2', 'table-', 'tableRow'];
const namesWithOtherCharacters = [
  'md:flex',
  'w-1/2',
  'grid-cols-[1fr_auto]',
  'bg-[--x]',
  'md:a__b__c'
];
const misshapenNames = [
  'table_active',
  'tableRow_',
  '_table',
  'table__',
  'table--',
  '--big',
  '__row',
  'table___row',
  'table---big',
  'table__-row'
];
const messageError: RuleTester.TestCaseError = {
  message:
    "Class 'table__row__cell' does not match the BEM pattern 'block__element--modifier'."
};

const validCase = (name: string, reason: string): RuleTester.ValidTestCase => {
  const testCase: RuleTester.ValidTestCase = {
    name: `accepts ${name}, ${reason}`,
    code: `<div class="${name}"></div>`
  };

  return testCase;
};

const invalidCase = (
  name: string,
  reason: string
): RuleTester.InvalidTestCase => {
  const testCase: RuleTester.InvalidTestCase = {
    name: `reports ${name}, ${reason}`,
    code: `<div class="${name}"></div>`,
    errors: [unexpectedClassError(name)]
  };

  return testCase;
};

const matchingCases = matchingNames.map((name) => {
  return validCase(name, 'which matches the pattern');
});
const withoutSeparatorCases = namesWithoutSeparator.map((name) => {
  return validCase(name, 'which has no _ and no --');
});
const otherCharacterCases = namesWithOtherCharacters.map((name) => {
  return validCase(name, 'which holds other characters');
});
const misshapenCases = misshapenNames.map((name) => {
  return invalidCase(name, 'which misplaces a separator');
});

const valid: RuleTester.ValidTestCase[] = [
  ...matchingCases,
  ...withoutSeparatorCases,
  ...otherCharacterCases,
  {
    name: 'accepts an element without classes',
    code: '<div id="a__b__c"></div>'
  }
];

const invalid: RuleTester.InvalidTestCase[] = [
  invalidCase('table__row__cell', 'which has two elements'),
  invalidCase('table--big--wide', 'which has two modifiers'),
  invalidCase('table--big__cell', 'which has an element after the modifier'),
  ...misshapenCases,
  {
    name: 'names the class and the pattern in the message',
    code: '<td class="table__row__cell"></td>',
    errors: [messageError]
  }
];

ruleTester.run(ruleName, rule, { valid, invalid });
