import { templateTester } from '@lint-suite/rule-test-support/utils/angular-template-tester.spec.util.ts';

import { reportedAt, rule } from './test/utils/rule-under-test.spec.util.ts';

const PROSE = [
  '<!-- The list of orders -->',
  '<!-- <header> -->',
  '<!-- <main> is rendered by <app-shell> -->',
  '<!-- The <main> of the page -->',
  '<!-- Wraps the <a></a> -->',
  '<!-- <b>Bold</b> is not allowed here -->',
  '<!-- Shown when a < b -->',
  '<!-- <3 -->',
  '<!-- <br> -->',
  '<!-- <br/> -->',
  '<!-- <order-list/> is replaced by <order-table/> -->',
  '<!-- <b>Old</b> is now <i>New</i> -->',
  '<!-- cspell:ignore orderz -->',
  '<!-- prettier-ignore -->',
  '<!-- https://example.com/<id> -->',
  '<!--[if IE]><p>Old</p><![endif]-->',
  '<!-- @if the order is new -->',
  '<!-- @for (order of orders) -->',
  '<!-- save(); -->',
  '<!-- <!DOCTYPE html> -->',
  '<!-- -->',
  '<!---->',
  '<div><!-- the end --></div>',
  '<p title="<!-- <b></b> -->">a</p>',
  '<p>// <b></b></p>',
  '<p /* <b></b> */>a</p>'
];

const CODE = [
  '<!-- <p>Orders</p> -->',
  '<!--<p>Orders</p>-->',
  '<!-- <app-order [order]="order" (save)="save()"></app-order> -->',
  '<!-- <app-order /> -->',
  '<!-- <app-order /><app-total /> -->',
  '<!-- <input id="a"> Accept <a href="b">c</a> -->',
  '<!-- <p>Old <b>name</b></p> -->',
  '<!-- <img src="a.png"> -->',
  '<!-- <p title="a > b">Orders</p> -->',
  '<!-- <p>a</p> <p>b</p> -->',
  '<!--\n  <ul>\n    <li>a</li>\n  </ul>\n-->',
  '<!-- <Order></Order> -->',
  '<!-- @if (isOpen) { <p>Orders</p> } -->',
  '<!-- @for (order of orders; track order.id) {\n  <app-order />\n} -->',
  '<!-- <ng-content></ng-content> -->'
];

const onCode = CODE.map((code) => reportedAt(code, {}));
const inMain = reportedAt('<main>\n  <!-- <p>\n  Orders</p> -->\n</main>', { line: 2, column: 3, endLine: 3 });
const invalid = [...onCode, inMain];

templateTester.run('lint-suite-angular-template/no-commented-out-code', rule, { valid: PROSE, invalid });
