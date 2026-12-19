import type { RuleExample } from '../../common/rule-docs.type.ts';

export const ANGULAR_TEMPLATE_RECOMMENDED_EXAMPLES: RuleExample[] = [
  {
    rule: '@angular-eslint/template/banana-in-box',
    summary:
      'Write a two-way binding as `[(value)]`, with the round brackets inside the square ones. `([value])` only listens for an output with the name `[value]`.',
    wrong: `<app-rating ([value])="rating" />
`,
    right: `<app-rating [(value)]="rating" />
`
  },
  {
    rule: '@angular-eslint/template/eqeqeq',
    summary:
      'Compare with `===` and `!==`. `==` and `!=` convert the values first, so `0` equals an empty text.',
    wrong: `@if (quantity() == 0) {
  <p>Sold out</p>
}
`,
    right: `@if (quantity() === 0) {
  <p>Sold out</p>
}
`,
    note: 'Comparisons with `null` and `undefined` are reported too. `value != null` checks for both, so write `value !== null && value !== undefined` when both can occur.'
  },
  {
    rule: '@angular-eslint/template/no-negated-async',
    summary:
      'Compare the result of the `async` pipe with a value instead of negating it. The pipe returns `null` until the first value arrives, and `!` treats that like `false`.',
    wrong: `@if (!(isLoggedIn$ | async)) {
  <a href="/login">Log in</a>
}
`,
    right: `@if ((isLoggedIn$ | async) === false) {
  <a href="/login">Log in</a>
}
`,
    note: 'Wrong can show the link for a moment to users who are logged in. Right waits for the first value.'
  },
  {
    rule: '@angular-eslint/template/prefer-control-flow',
    summary:
      'Use the built-in blocks `@if`, `@for` and `@switch` instead of `*ngIf`, `*ngFor` and `[ngSwitch]`.',
    wrong: `<p *ngIf="error()">{{ error() }}</p>
`,
    right: `@if (error()) {
  <p>{{ error() }}</p>
}
`,
    note: '`ng generate @angular/core:control-flow` rewrites the templates of a whole project.'
  }
];
