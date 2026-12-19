import type { RuleExample } from '../../common/rule-docs.type.ts';

export const ANGULAR_TEMPLATE_ACCESSIBILITY_EXAMPLES: RuleExample[] = [
  {
    rule: '@angular-eslint/template/alt-text',
    summary:
      'Give every image an `alt` text that says what it shows. Screen readers read it out.',
    wrong: `<img height="200" ngSrc="/red-shoe.jpg" width="300" />
`,
    right: `<img alt="Red running shoe" height="200" ngSrc="/red-shoe.jpg" width="300" />
`,
    note: 'Write `alt=""` for an image that is only decoration, so screen readers skip it.'
  },
  {
    rule: '@angular-eslint/template/click-events-have-key-events',
    summary:
      'Make everything that can be clicked work with the keyboard too. Use a `<button>`, which does this by itself, or add a `keydown`, `keyup` or `keypress` handler.',
    wrong: `<div (click)="openCart()">Cart</div>
`,
    right: `<button type="button" (click)="openCart()">Cart</button>
`
  },
  {
    rule: '@angular-eslint/template/elements-content',
    summary:
      'Put text in every heading, link and button, or give it an `aria-label`. Without it a screen reader only says "button".',
    wrong: `<button class="close-icon" type="button" (click)="close()"></button>
`,
    right: `<button
  aria-label="Close"
  class="close-icon"
  type="button"
  (click)="close()"
></button>
`
  },
  {
    rule: '@angular-eslint/template/interactive-supports-focus',
    summary:
      'Make every element with a click or key handler reachable with the Tab key. Add `tabindex="0"`, or use a `<button>`.',
    wrong: `<div role="button" (click)="openCart()" (keydown.enter)="openCart()">Cart</div>
`,
    right: `<div
  role="button"
  tabindex="0"
  (click)="openCart()"
  (keydown.enter)="openCart()"
>
  Cart
</div>
`
  },
  {
    rule: '@angular-eslint/template/label-has-associated-control',
    summary:
      'Connect every `<label>` to its form field. Set `for` to the `id` of the field, or put the field inside the label.',
    wrong: `<label>Email</label>
<input id="email" type="email" />
`,
    right: `<label for="email">Email</label>
<input id="email" type="email" />
`
  },
  {
    rule: '@angular-eslint/template/mouse-events-have-key-events',
    summary:
      'Add `focus` next to `mouseover` and `blur` next to `mouseout`, so keyboard users get the same result as mouse users.',
    wrong: `<button type="button" (mouseout)="hideHint()" (mouseover)="showHint()">
  Delivery
</button>
`,
    right: `<button
  type="button"
  (blur)="hideHint()"
  (focus)="showHint()"
  (mouseout)="hideHint()"
  (mouseover)="showHint()"
>
  Delivery
</button>
`
  },
  {
    rule: '@angular-eslint/template/no-autofocus',
    summary:
      'Do not use `autofocus`. It moves the focus when the page opens, and screen reader users miss everything before the field.',
    wrong: `<input aria-label="Search" autofocus type="search" />
`,
    right: `<input aria-label="Search" type="search" />
`
  },
  {
    rule: '@angular-eslint/template/no-distracting-elements',
    summary:
      'Do not use `<marquee>` or `<blink>`. Moving text is hard to read, and both elements are outdated.',
    wrong: `<marquee>Sale ends today</marquee>
`,
    right: `<p>Sale ends today</p>
`
  },
  {
    rule: '@angular-eslint/template/role-has-required-aria',
    summary:
      'Add the ARIA attributes that a `role` needs. A checkbox, for example, must say whether it is checked.',
    wrong: `<span role="checkbox" tabindex="0">Gift wrap</span>
`,
    right: `<span [attr.aria-checked]="isGift()" role="checkbox" tabindex="0">Gift wrap</span>
`,
    note: 'The message names the missing attributes. `<input type="checkbox">` needs no role and no ARIA attribute.'
  },
  {
    rule: '@angular-eslint/template/table-scope',
    summary:
      'Use `scope` only on `<th>`. If the cell is a heading, change `<td>` to `<th>`. If not, remove `scope`.',
    wrong: `<table>
  <tr>
    <td scope="row">Price</td>
    <td>{{ price() }}</td>
  </tr>
</table>
`,
    right: `<table>
  <tr>
    <th scope="row">Price</th>
    <td>{{ price() }}</td>
  </tr>
</table>
`
  },
  {
    rule: '@angular-eslint/template/valid-aria',
    summary:
      'Use only ARIA attributes that exist, with values they allow. Browsers ignore a misspelled name without an error.',
    wrong: `<h2 id="filters">Filters</h2>
<section aria-labeledby="filters">{{ filterText() }}</section>
`,
    right: `<h2 id="filters">Filters</h2>
<section aria-labelledby="filters">{{ filterText() }}</section>
`,
    note: 'The correct name has a double `l`: `labelledby`.'
  }
];
