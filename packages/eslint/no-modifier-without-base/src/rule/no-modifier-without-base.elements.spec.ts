import type { RuleTester } from 'eslint';

import {
  missingBaseError,
  rule,
  ruleName,
  ruleTester
} from './test/utils/rule-under-test.spec.util.ts';

const tableError = missingBaseError('table--big', 'table');

const valid: RuleTester.ValidTestCase[] = [
  {
    name: 'skips an element whose class attribute holds an unreadable word',
    code: '<div class="table--big {{ extra }}"></div>'
  },
  {
    name: 'skips a whole-word interpolation even when it holds literals',
    code: `<div class="table--big {{ on ? 'table' : '' }}"></div>`
  },
  {
    name: 'skips an element with an unreadable class binding',
    code: '<div class="table--big" [class]="classes()"></div>'
  },
  {
    name: 'skips an element with an unreadable attr.class binding',
    code: '<div class="table--big" [attr.class]="classes()"></div>'
  },
  {
    name: 'skips an element with an unreadable ngClass binding',
    code: '<div class="table--big" [ngClass]="classes()"></div>'
  },
  {
    name: 'skips an element with an unreadable className binding',
    code: '<div class="table--big" [className]="classes()"></div>'
  },
  {
    name: 'skips an element with an unreadable classList binding',
    code: '<div class="table--big" [classList]="classes()"></div>'
  },
  {
    name: 'skips an element with a TypeScript placeholder in an inline template',
    code: '<div class="${BLOCK} table--big"></div>'
  },
  {
    name: 'skips an element with a partial TypeScript placeholder',
    code: '<div class="${BLOCK}__row table__row--on"></div>'
  },
  {
    name: 'skips an element with a TypeScript placeholder next to an interpolation',
    code: '<div class="table--big ${BLOCK}{{ suffix }}"></div>'
  },
  {
    name: 'skips an element with a TypeScript placeholder in a class binding',
    code: `<div class="table--big" [class]="'\${BLOCK}'"></div>`
  },
  {
    name: 'skips a custom element',
    code: '<app-card class="table--big"></app-card>'
  },
  {
    name: 'skips ng-container',
    code: '<ng-container class="table--big"></ng-container>'
  },
  {
    name: 'skips ng-template',
    code: '<ng-template class="table--big"></ng-template>'
  },
  {
    name: 'skips ng-content',
    code: '<ng-content class="table--big" />'
  }
];

const invalid: RuleTester.InvalidTestCase[] = [
  {
    name: 'checks SVG elements',
    code: '<svg class="table--big"><path class="table--big" /></svg>',
    errors: [tableError, tableError]
  },
  {
    name: 'checks an element inside a custom element',
    code: '<app-card><p class="table--big"></p></app-card>',
    errors: [tableError]
  },
  {
    name: 'reads only the name of a class binding',
    code: '<div class="table--big" [class.wide]="isWide()"></div>',
    errors: [tableError]
  },
  {
    name: 'reads only the name of a class binding for a class named class',
    code: '<div class="table--big" [class.class]="isWide()"></div>',
    errors: [tableError]
  },
  {
    name: 'does not skip an element with an unreadable routerLinkActive',
    code: '<a class="table--big" [routerLinkActive]="cls"></a>',
    errors: [tableError]
  },
  {
    name: 'does not skip an element with an unreadable animate.enter',
    code: '<div class="table--big" [animate.enter]="cls"></div>',
    errors: [tableError]
  },
  {
    name: 'does not skip an element with an unreadable animate.leave',
    code: '<div class="table--big" [animate.leave]="cls"></div>',
    errors: [tableError]
  }
];

ruleTester.run(ruleName, rule, { valid, invalid });
