import type { RuleExample } from '../../common/rule-docs.type.ts';

const CARD_COMPONENT = `import { Component, input } from '@angular/core';

@Component({
  selector: 'app-card',
  templateUrl: './card.component.html',
  styleUrl: './card.component.scss'
})
export class CardComponent {
  public readonly title = input.required<string>();
}
`;

const CARD_STYLES = `.card {
  padding: 1rem;
}

.card__title {
  font-weight: 700;
}
`;

export const ANGULAR_TEMPLATE_OWN_EXAMPLES: RuleExample[] = [
  {
    rule: 'lint-suite-angular-template/no-unstyled-classes',
    summary:
      'Use only class names that a stylesheet of the component selects. Fix the typo, add the missing style, or remove the class.',
    wrong: {
      'card.component.html': `<article class="card">
  <h2 class="card__titel">{{ title() }}</h2>
</article>
`,
      'card.component.ts': CARD_COMPONENT,
      'card.component.scss': CARD_STYLES
    },
    right: {
      'card.component.html': `<article class="card">
  <h2 class="card__title">{{ title() }}</h2>
</article>
`,
      'card.component.ts': CARD_COMPONENT,
      'card.component.scss': CARD_STYLES
    },
    note: 'Global stylesheets in the `styles` of the Angular build are found automatically. List a stylesheet that no build names in the `globalStyles` option.'
  },
  {
    rule: 'lint-suite-angular-template/no-modifier-without-base',
    summary:
      'Put the base class next to its modifier on the same element. `menu__item--active` only changes a detail. The base styles come from `menu__item`.',
    wrong: `<li class="menu__item--active">Orders</li>
`,
    right: `<li class="menu__item menu__item--active">Orders</li>
`
  },
  {
    rule: 'lint-suite-angular-template/bem-class-pattern',
    summary: 'Write BEM class names as `block__element--modifier`, with at most one element and one modifier.',
    wrong: `<span class="card__header__title">Order</span>
<span class="card card_active">Paid</span>
`,
    right: `<span class="card__title">Order</span>
<span class="card card--active">Paid</span>
`,
    note: 'An element belongs to the block, not to another element, so the name does not repeat where it sits in the HTML.'
  },
  {
    rule: 'lint-suite-angular-template/no-commented-out-code',
    summary: 'Delete markup instead of commenting it out. Version control keeps the old lines.',
    wrong: `<h1>Orders</h1>
<!-- <app-order-filter /> -->
`,
    right: `<!-- The filter returns when the list has more than one page. -->
<h1>Orders</h1>
`,
    note: 'A comment that only names a tag, such as `<!-- The <main> of the page -->`, is allowed.'
  },
  {
    rule: '@angular-eslint/template/prefer-template-literal',
    summary: 'Build text with a template literal instead of `+`.',
    wrong: `<p>{{ 'Hello ' + name() + '!' }}</p>
`,
    right: `<p>{{ \`Hello \${name()}!\` }}</p>
`
  },
  {
    rule: '@angular-eslint/template/no-any',
    summary: 'Do not use `$any()`. It turns off type checking for the value. Correct the type in the component instead.',
    wrong: `<p>{{ $any(product()).discount }}</p>
`,
    right: `<p>{{ product().discount }}</p>
`,
    note: 'If Right does not compile, add `discount` to the type of `product`.'
  },
  {
    rule: '@angular-eslint/template/no-duplicate-attributes',
    summary: 'Set each attribute, input and output only once per element. Keep the one you need and remove the other.',
    wrong: `<app-price [currency]="currency()" currency="EUR" />
`,
    right: `<app-price [currency]="currency()" />
`,
    note: '`class="card" [class]="theme()"` is reported too. Write `[class]="[\'card\', theme()]"` instead.'
  },
  {
    rule: '@angular-eslint/template/button-has-type',
    summary: 'Give every `<button>` a `type`. Without one it is a submit button, and a click sends the form around it.',
    wrong: `<form>
  <button (click)="addRow()">Add row</button>
</form>
`,
    right: `<form>
  <button type="button" (click)="addRow()">Add row</button>
</form>
`,
    note: 'Use `type="submit"` for the button that sends the form.'
  },
  {
    rule: '@angular-eslint/template/no-positive-tabindex',
    summary:
      'Do not set `tabindex` above 0. Such elements come first when the user presses Tab, before the rest of the page. Put the elements in the right order in the HTML instead.',
    wrong: `<a href="/help">Help</a>
<a href="/cart" tabindex="1">Cart</a>
`,
    right: `<a href="/cart">Cart</a>
<a href="/help">Help</a>
`,
    note: 'Use `tabindex="0"` to make an element reachable that is not by itself, such as a `<div>`.'
  },
  {
    rule: '@angular-eslint/template/prefer-self-closing-tags',
    summary: 'Close components without content with `/>`. Native elements such as `<div></div>` are not checked.',
    wrong: `<app-cart [items]="items()"></app-cart>
`,
    right: `<app-cart [items]="items()" />
`
  },
  {
    rule: '@angular-eslint/template/prefer-ngsrc',
    summary: 'Use `ngSrc` instead of `src` on images. Angular then loads them lazily and reserves their space on the page.',
    wrong: `<img alt="Red shoe" height="200" src="/red-shoe.jpg" width="300" />
`,
    right: `<img alt="Red shoe" height="200" ngSrc="/red-shoe.jpg" width="300" />
`,
    note: 'Add `NgOptimizedImage` to the `imports` of the component. `ngSrc` needs `width` and `height`, or `fill`.'
  },
  {
    rule: '@angular-eslint/template/prefer-built-in-pipes',
    summary:
      'Change the case of text with a pipe such as `uppercase` or `lowercase`, not with a method. A pipe runs only when its value changes.',
    wrong: `<p>{{ country().toUpperCase() }}</p>
`,
    right: `<p>{{ country() | uppercase }}</p>
`,
    note: 'Add `UpperCasePipe` to the `imports` of the component.'
  },
  {
    rule: '@angular-eslint/template/no-interpolation-in-attributes',
    summary: 'Bind an attribute with `[name]="value"` instead of `{{ }}`, also when only a part of the text changes.',
    wrong: `<a href="/orders/{{ orderId() }}">Order</a>
`,
    right: `<a [href]="\`/orders/\${orderId()}\`">Order</a>
`
  },
  {
    rule: '@angular-eslint/template/no-nested-tags',
    summary:
      'Do not put a `<p>` inside a `<p>` or an `<a>` inside an `<a>`. The browser closes the outer tag early, so the page differs from the template.',
    wrong: `<a href="/shoes/42">
  Red shoe
  <a href="/brands/acme">Acme</a>
</a>
`,
    right: `<a href="/shoes/42">Red shoe</a>
<a href="/brands/acme">Acme</a>
`,
    note: 'For a `<p>` directly inside a `<p>`, the linter shows the parsing error `Unexpected closing tag "p"` instead.'
  },
  {
    rule: '@angular-eslint/template/use-track-by-function',
    summary:
      'Tell Angular how to recognize each item of a list, so it keeps the elements of unchanged items. `@for` does this with `track`.',
    wrong: `<li *ngFor="let order of orders()">{{ order.name }}</li>
`,
    right: `@for (order of orders(); track order.id) {
  <li>{{ order.name }}</li>
}
`,
    note: 'With `*ngFor`, add `; trackBy: trackById` and a method `trackById` that returns the ID. `prefer-control-flow` still reports `*ngFor`.'
  },
  {
    rule: '@angular-eslint/template/prefer-at-else',
    summary: 'Use `@else` instead of a second `@if` with the opposite condition.',
    wrong: `@if (isPaid()) {
  <p>Paid</p>
}
@if (!isPaid()) {
  <p>Open</p>
}
`,
    right: `@if (isPaid()) {
  <p>Paid</p>
} @else {
  <p>Open</p>
}
`
  },
  {
    rule: '@angular-eslint/template/prefer-at-empty',
    summary: 'Show the text for an empty list in an `@empty` block after `@for`, not in a separate `@if`.',
    wrong: `@for (order of orders(); track order.id) {
  <p>{{ order.name }}</p>
}
@if (orders().length === 0) {
  <p>No orders yet</p>
}
`,
    right: `@for (order of orders(); track order.id) {
  <p>{{ order.name }}</p>
} @empty {
  <p>No orders yet</p>
}
`
  },
  {
    rule: '@angular-eslint/template/prefer-contextual-for-variables',
    summary:
      'Use `$index`, `$first`, `$last`, `$even`, `$odd` and `$count` directly in a `@for` block. Do not give them another name or calculate them yourself.',
    wrong: `@for (step of steps(); track step.id; let i = $index) {
  <p>{{ i + 1 }}. {{ step.name }}</p>
}
`,
    right: `@for (step of steps(); track step.id) {
  <p>{{ $index + 1 }}. {{ step.name }}</p>
}
`
  },
  {
    rule: '@angular-eslint/template/no-empty-control-flow',
    summary: 'Do not leave a block such as `@if` or `@else` empty. Remove it, or turn the condition around.',
    wrong: `@if (isLoading()) {
} @else {
  <app-orders />
}
`,
    right: `@if (!isLoading()) {
  <app-orders />
}
`
  },
  {
    rule: '@angular-eslint/template/require-switch-default',
    summary:
      'End every `@switch` with `@default never;` or a `@default` block. Without one, a value that has no `@case` shows nothing, and no error tells you.',
    wrong: `@switch (status()) {
  @case ('open') {
    <p>Open</p>
  }
  @case ('paid') {
    <p>Paid</p>
  }
}
`,
    right: `@let current = status();
@switch (current) {
  @case ('open') {
    <p>Open</p>
  }
  @case ('paid') {
    <p>Paid</p>
  }
  @default never;
}
`,
    note: 'With `@default never;`, the build fails when a value of the type has no `@case`. A signal needs the `@let`, because Angular cannot narrow a call. For a union of objects, as in `@switch (item.kind)`, write `@default never(item);`. For a plain `string`, use `@default { … }`. To show nothing on purpose, put a comment in the block, because `no-empty-control-flow` reports an empty one.'
  },
  {
    rule: '@angular-eslint/template/prefer-class-binding',
    summary: 'Use `[class.name]` or `[class]` instead of `[ngClass]`. Both are part of Angular templates and need no import.',
    wrong: `<li [ngClass]="{ 'tab--active': isActive() }" class="tab">Orders</li>
`,
    right: `<li [class.tab--active]="isActive()" class="tab">Orders</li>
`
  },
  {
    rule: '@angular-eslint/template/prefer-style-binding',
    summary: 'Use `[style.property]` instead of `[ngStyle]`. It is part of Angular templates and needs no import.',
    wrong: `<div [ngStyle]="{ 'width.%': progress() }"></div>
`,
    right: `<div [style.width.%]="progress()"></div>
`,
    note: '`no-inline-styles` reports both sides. Use a class where you can. For a value that only exists at runtime, put `<!-- eslint-disable-next-line @angular-eslint/template/no-inline-styles -->` above the element.'
  },
  {
    rule: '@angular-eslint/template/no-multi-token-class-key',
    summary: 'Write one class name per key in a `[class]` object. Angular ignores a key with a space, so none of its classes are set.',
    wrong: `<li [class]="{ 'tab--active tab--large': isActive() }" class="tab">Orders</li>
`,
    right: `<li [class]="{ 'tab--active': isActive(), 'tab--large': isActive() }" class="tab">Orders</li>
`,
    note: '`[ngClass]` allows several names in one key, so split them when you replace it with `[class]`.'
  },
  {
    rule: '@angular-eslint/template/prefer-let-for-async-pipe',
    summary:
      'Put the result of an `async` pipe in a `@let` when you need it more than once. Each `async` pipe subscribes again, which can send a request twice.',
    wrong: `<h2>{{ (user$ | async)?.name }}</h2>
<p>{{ (user$ | async)?.email }}</p>
`,
    right: `@let user = user$ | async;
<h2>{{ user?.name }}</h2>
<p>{{ user?.email }}</p>
`,
    note: 'Two pipes in different views, such as one inside an `@if` block and one outside, are not reported.'
  },
  {
    rule: '@angular-eslint/template/no-outerhtml',
    summary: 'Do not bind `outerHTML`. It replaces the element itself, and Angular then fails on the next change.',
    wrong: `<div [outerHTML]="description()"></div>
`,
    right: `<div [innerHTML]="description()"></div>
`
  },
  {
    rule: '@angular-eslint/template/prefer-static-string-properties',
    summary: 'Write a fixed text as a plain attribute, without square brackets. Angular then does not check it for changes.',
    wrong: `<app-badge [label]="'New'" />
`,
    right: `<app-badge label="New" />
`
  },
  {
    rule: '@angular-eslint/template/no-non-null-assertion',
    summary: 'Do not use `!` to claim that a value exists. Use `?.`, or check the value with `@if`.',
    wrong: `<p>{{ user()!.name }}</p>
`,
    right: `<p>{{ user()?.name }}</p>
`
  },
  {
    rule: '@angular-eslint/template/no-inline-styles',
    summary: 'Put styles in the stylesheet of the component and set a class. `style`, `[style]` and `[ngStyle]` are all reported.',
    wrong: {
      'x.component.html': `<p style="color: red">Payment failed</p>
`
    },
    right: {
      'x.component.html': `<p class="error">Payment failed</p>
`,
      'x.component.scss': `.error {
  color: red;
}
`
    }
  },
  {
    rule: '@angular-eslint/template/conditional-complexity',
    summary: 'Keep conditions in the template short. Move a long one into a `computed` signal of the component and give it a name.',
    wrong: {
      'x.component.html': `@if (
  order().isPaid &&
  !order().isShipped &&
  order().stock > 0 &&
  (order().isExpress || order().weight < 20)
) {
  <button type="button">Ship</button>
}
`
    },
    right: {
      'x.component.html': `@if (canShip()) {
  <button type="button">Ship</button>
}
`,
      'x.component.ts': `import { Component, computed, input } from '@angular/core';

import type { Order } from './order';

@Component({ selector: 'app-order', templateUrl: './x.component.html' })
export class OrderComponent {
  public readonly order = input.required<Order>();

  protected readonly canShip = computed(() => {
    const { isPaid, isShipped, stock, isExpress, weight } = this.order();
    const isSendable = isExpress || weight < 20;

    return isPaid && !isShipped && stock > 0 && isSendable;
  });
}
`
    },
    note: 'Each `&&`, `||`, comparison and `? :` counts as one. Wrong has six.'
  },
  {
    rule: '@angular-eslint/template/attributes-order',
    summary:
      'Write attributes in this order: `*directive`, `#reference`, `[input]`, `[(twoWay)]`, plain attribute, `(output)`. Sort each group by name.',
    wrong: `<input (input)="search()" type="search" [value]="query()" #box />
`,
    right: `<input #box [value]="query()" type="search" (input)="search()" />
`,
    note: '`eslint --fix` sorts them for you.'
  }
];
