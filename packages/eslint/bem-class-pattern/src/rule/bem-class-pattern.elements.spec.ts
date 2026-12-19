import type { RuleTester } from 'eslint';

import {
  rule,
  ruleName,
  ruleTester,
  unexpectedClassError
} from './test/utils/rule-under-test.spec.util.ts';

const nestedError = unexpectedClassError('a__b__c');

const valid: RuleTester.ValidTestCase[] = [
  {
    name: 'skips ng-template',
    code: '<ng-template class="a__b__c"></ng-template>'
  },
  {
    name: 'skips ng-content',
    code: '<ng-content class="a__b__c" />'
  },
  {
    name: 'skips an element with a TypeScript placeholder in an inline template',
    code: '<div class="${ MY_BLOCK } table--big a__b__c"></div>'
  },
  {
    name: 'skips an element with a TypeScript placeholder next to an interpolation',
    code: '<div class="{{ s }}${ MY_BLOCK }"></div>'
  },
  {
    name: 'skips an element with a TypeScript placeholder in a class binding',
    code: `<div class="a__b__c" [class]="'\${ MY_BLOCK }'"></div>`
  }
];

const invalid: RuleTester.InvalidTestCase[] = [
  {
    name: 'checks SVG elements',
    code: '<svg class="a__b__c"><path class="a__b__c" /></svg>',
    errors: [nestedError, nestedError]
  },
  {
    name: 'checks a custom element',
    code: '<app-card class="a__b__c"></app-card>',
    errors: [nestedError]
  },
  {
    name: 'checks the static class beside an unreadable word',
    code: '<div class="a__b__c {{ extra }}"></div>',
    errors: [nestedError]
  },
  {
    name: 'checks the static class beside an unreadable class binding',
    code: '<div class="a__b__c" [class]="cls()"></div>',
    errors: [nestedError]
  },
  {
    name: 'checks the static class beside an Angular template literal',
    code: '<div class="a__b__c" [class]="`x-${n}`"></div>',
    errors: [nestedError]
  },
  {
    name: 'checks a literal beside an Angular template literal',
    code: `<div [class]="on ? \`x-\${n}\` : 'a__b__c'"></div>`,
    errors: [nestedError]
  },
  {
    name: 'checks an element with a TypeScript placeholder in another attribute',
    code: '<div class="a__b__c" title="${ t }"></div>',
    errors: [nestedError]
  }
];

ruleTester.run(ruleName, rule, { valid, invalid });
