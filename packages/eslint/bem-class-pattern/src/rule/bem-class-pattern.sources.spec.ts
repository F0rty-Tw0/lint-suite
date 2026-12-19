import type { RuleTester } from 'eslint';

import {
  rule,
  ruleName,
  ruleTester,
  unexpectedClassError
} from './test/utils/rule-under-test.spec.util.ts';

const nestedError = unexpectedClassError('a__b__c');
const stackedError = unexpectedClassError('a--b--c');
const staticTokenError: RuleTester.TestCaseError = {
  ...nestedError,
  line: 1,
  column: 15,
  endColumn: 22
};
const classBindingError: RuleTester.TestCaseError = {
  ...nestedError,
  line: 1,
  column: 7,
  endColumn: 20
};
const expressionError: RuleTester.TestCaseError = {
  ...nestedError,
  line: 1,
  column: 6,
  endColumn: 25
};

const valid: RuleTester.ValidTestCase[] = [
  {
    name: 'does not read a partly interpolated word',
    code: '<div class="a__b__{{ c }}"></div>'
  },
  {
    name: 'does not split a word around its interpolation',
    code: '<div class="x{{ n }}a__b__c"></div>'
  },
  {
    name: 'does not read a literal inside an interpolation',
    code: `<div class="{{ on ? 'a__b__c' : '' }}"></div>`
  },
  {
    name: 'does not read a static ngClass',
    code: '<div ngClass="a__b__c"></div>'
  },
  {
    name: 'does not read an ngClass binding',
    code: `<div [ngClass]="{ 'a__b__c': on }"></div>`
  },
  {
    name: 'does not read a className binding',
    code: `<div [className]="'a__b__c'"></div>`
  },
  {
    name: 'does not read an attr.class binding',
    code: `<div [attr.class]="'a__b__c'"></div>`
  },
  {
    name: 'does not read a classList binding',
    code: `<div [classList]="'a__b__c'"></div>`
  }
];

const invalid: RuleTester.InvalidTestCase[] = [
  {
    name: 'reports a static class at its own columns',
    code: '<div class="t a__b__c"></div>',
    errors: [staticTokenError]
  },
  {
    name: 'reports a class binding at its key',
    code: '<div [class.a__b__c]="on"></div>',
    errors: [classBindingError]
  },
  {
    name: 'reports a literal of a class expression at the binding',
    code: `<div [class]="'a__b__c'"></div>`,
    errors: [expressionError]
  },
  {
    name: 'reads both branches of a ternary',
    code: `<div [class]="on ? 'a__b__c' : 'a--b--c'"></div>`,
    errors: [nestedError, stackedError]
  },
  {
    name: 'reads the items of an array',
    code: `<div [class]="['a__b__c', 'a--b--c']"></div>`,
    errors: [nestedError, stackedError]
  },
  {
    name: 'reads the keys of an object',
    code: `<div [class]="{ 'a__b__c': on }"></div>`,
    errors: [nestedError]
  },
  {
    name: 'reads a name behind a logical operator',
    code: `<div [class]="active && 'a__b__c'"></div>`,
    errors: [nestedError]
  },
  {
    name: 'reads a whole word outside an interpolation',
    code: '<div class="a__b__c btn-{{ n }}"></div>',
    errors: [nestedError]
  },
  {
    name: 'reads a static routerLinkActive class',
    code: '<a routerLinkActive="a__b__c"></a>',
    errors: [nestedError]
  },
  {
    name: 'reads a bound routerLinkActive literal',
    code: `<a [routerLinkActive]="'a__b__c'"></a>`,
    errors: [nestedError]
  },
  {
    name: 'reads a static animate.enter class',
    code: '<div animate.enter="a__b__c"></div>',
    errors: [nestedError]
  },
  {
    name: 'reads a bound animate.enter literal',
    code: `<div [animate.enter]="'a__b__c'"></div>`,
    errors: [nestedError]
  },
  {
    name: 'reads a static animate.leave class',
    code: '<div animate.leave="a__b__c"></div>',
    errors: [nestedError]
  },
  {
    name: 'reads a bound animate.leave literal',
    code: `<div [animate.leave]="'a__b__c'"></div>`,
    errors: [nestedError]
  },
  {
    name: 'reports every token that repeats a name',
    code: '<div class="a__b__c a__b__c"></div>',
    errors: [nestedError, nestedError]
  },
  {
    name: 'reports a name that both branches of a ternary hold once',
    code: `<div [class]="on ? 'a__b__c' : 'a__b__c'"></div>`,
    errors: [nestedError]
  }
];

ruleTester.run(ruleName, rule, { valid, invalid });
