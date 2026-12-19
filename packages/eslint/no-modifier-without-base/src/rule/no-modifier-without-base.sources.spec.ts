import type { RuleTester } from 'eslint';

import {
  missingBaseError,
  rule,
  ruleName,
  ruleTester
} from './test/utils/rule-under-test.spec.util.ts';

const tableError = missingBaseError('table--big', 'table');
const staticTokenError: RuleTester.TestCaseError = {
  ...tableError,
  line: 1,
  column: 15,
  endColumn: 25
};
const classBindingError: RuleTester.TestCaseError = {
  ...tableError,
  line: 1,
  column: 7,
  endColumn: 23
};
const expressionError: RuleTester.TestCaseError = {
  ...tableError,
  line: 1,
  column: 6,
  endColumn: 28
};

const valid: RuleTester.ValidTestCase[] = [
  {
    name: 'counts a class binding as the base',
    code: '<div class="table--big" [class.table]="on"></div>'
  },
  {
    name: 'counts a static class as the base of a class binding',
    code: '<div class="table" [class.table--big]="on"></div>'
  },
  {
    name: 'counts a literal of a class expression as the base',
    code: `<div class="table--big" [class]="['table']"></div>`
  },
  {
    name: 'counts both branches of a ternary',
    code: `<div [class]="big ? 'table--big' : 'table'"></div>`
  },
  {
    name: 'counts a name behind a logical operator as the base',
    code: `<div class="table--big" [class]="on && 'table'"></div>`
  },
  {
    name: 'counts a routerLinkActive class as the base',
    code: '<a class="table--big" routerLinkActive="table"></a>'
  },
  {
    name: 'counts a bound animate.enter literal as the base',
    code: `<div class="table--big" [animate.enter]="'table'"></div>`
  },
  {
    name: 'counts a static ngClass as the base',
    code: '<div class="table--big" ngClass="table"></div>'
  },
  {
    name: 'counts a literal of an ngClass binding as the base',
    code: `<div class="table--big" [ngClass]="{ table: on }"></div>`
  },
  {
    name: 'counts a literal of a className binding as the base',
    code: `<div class="table--big" [className]="'table'"></div>`
  },
  {
    name: 'counts a literal of an attr.class binding as the base',
    code: `<div class="table--big" [attr.class]="'table'"></div>`
  },
  {
    name: 'accepts a modifier in a static ngClass',
    code: '<div ngClass="table--big"></div>'
  },
  {
    name: 'accepts a modifier in an ngClass binding',
    code: `<div [ngClass]="{ 'table--big': on }"></div>`
  },
  {
    name: 'accepts a modifier in a className binding',
    code: `<div [className]="'table--big'"></div>`
  },
  {
    name: 'accepts a modifier in an attr.class binding',
    code: `<div [attr.class]="'table--big'"></div>`
  },
  {
    name: 'accepts a partly interpolated modifier',
    code: '<div class="table--{{ size }}"></div>'
  },
  {
    name: 'does not split a word around its interpolation',
    code: '<div class="x{{ n }}table--big"></div>'
  },
  {
    name: 'counts a partly interpolated word that can produce the base',
    code: '<div class="{{ a }}__row t__row--on"></div>'
  },
  {
    name: 'counts a partly interpolated ngClass word that can produce the base',
    code: '<div class="t__row--on" ngClass="{{ a }}__row"></div>'
  },
  {
    name: 'counts a partly interpolated routerLinkActive word that can produce the base',
    code: '<a class="t__row--on" routerLinkActive="{{ a }}__row"></a>'
  }
];

const invalid: RuleTester.InvalidTestCase[] = [
  {
    name: 'reports a static class at its own columns',
    code: '<div class="t table--big"></div>',
    errors: [staticTokenError]
  },
  {
    name: 'reports a class binding at its key',
    code: '<div [class.table--big]="on"></div>',
    errors: [classBindingError]
  },
  {
    name: 'reports a literal of a class expression at the binding',
    code: `<div [class]="'table--big'"></div>`,
    errors: [expressionError]
  },
  {
    name: 'reports a modifier next to a name behind a logical operator',
    code: `<div class="table--big" [class]="on && 'wide'"></div>`,
    errors: [tableError]
  },
  {
    name: 'reports a whole word of an interpolated class attribute',
    code: '<div class="table--big btn-{{ n }}"></div>',
    errors: [tableError]
  },
  {
    name: 'reports a static routerLinkActive class',
    code: '<a routerLinkActive="table--big"></a>',
    errors: [tableError]
  },
  {
    name: 'reports a bound routerLinkActive literal',
    code: `<a [routerLinkActive]="'table--big'"></a>`,
    errors: [tableError]
  },
  {
    name: 'reports a static animate.enter class',
    code: '<div animate.enter="table--big"></div>',
    errors: [tableError]
  },
  {
    name: 'reports a bound animate.leave literal',
    code: `<div [animate.leave]="'table--big'"></div>`,
    errors: [tableError]
  },
  {
    name: 'reports every token that repeats a modifier',
    code: '<div class="table--big table--big"></div>',
    errors: [tableError, tableError]
  },
  {
    name: 'reports a modifier that one binding holds twice once',
    code: `<div [class]="['table--big', 'table--big']"></div>`,
    errors: [tableError]
  },
  {
    name: 'reports a modifier once per attribute and binding',
    code: '<div class="table--big" [class.table--big]="on"></div>',
    errors: [tableError, tableError]
  },
  {
    name: 'ignores a partly interpolated word that cannot produce the base',
    code: '<div class="table--big table--{{ size }}"></div>',
    errors: [tableError]
  },
  {
    name: 'does not count the value of another attribute as the base',
    code: '<div id="table" class="table--big"></div>',
    errors: [tableError]
  },
  {
    name: 'does not count a class of the parent element as the base',
    code: '<div class="table"><p class="table--big"></p></div>',
    errors: [tableError]
  }
];

ruleTester.run(ruleName, rule, { valid, invalid });
