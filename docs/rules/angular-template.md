# Angular templates

<!-- Generated file. Edit the examples in shared/rule-docs/src/examples, then run: pnpm exec nx run rule-docs:generate -->

This preset checks Angular templates in `.html` files.

- [Rules added by lint-suite](#rules-added-by-lint-suite)
- [From angular-eslint `templateAccessibility`](#from-angular-eslint-templateaccessibility)
- [From angular-eslint `templateRecommended`](#from-angular-eslint-templaterecommended)

## Rules added by lint-suite

### `lint-suite-angular-template/bem-class-pattern`

Write BEM class names as `block__element--modifier`, with at most one element and one modifier.

**Error**

**Wrong**

```html
<span class="card__header__title">Order</span>
<span class="card card_active">Paid</span>
```

**Right**

```html
<span class="card__title">Order</span>
<span class="card card--active">Paid</span>
```

An element belongs to the block, not to another element, so the name does not repeat where it sits in the HTML.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/bem-class-pattern#readme)

### `lint-suite-angular-template/no-commented-out-code`

Delete markup instead of commenting it out. Version control keeps the old lines.

**Error**

**Wrong**

```html
<h1>Orders</h1>
<!-- <app-order-filter /> -->
```

**Right**

```html
<!-- The filter returns when the list has more than one page. -->
<h1>Orders</h1>
```

A comment that only names a tag, such as `<!-- The <main> of the page -->`, is allowed.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-commented-out-code#readme)

### `lint-suite-angular-template/no-modifier-without-base`

Put the base class next to its modifier on the same element. `menu__item--active` only changes a detail. The base styles come from `menu__item`.

**Error**

**Wrong**

```html
<li class="menu__item--active">Orders</li>
```

**Right**

```html
<li class="menu__item menu__item--active">Orders</li>
```

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-modifier-without-base#readme)

### `lint-suite-angular-template/no-unstyled-classes`

Use only class names that a stylesheet of the component selects. Fix the typo, add the missing style, or remove the class.

**Error**

**Wrong**

`card.component.html`

```html
<article class="card">
  <h2 class="card__titel">{{ title() }}</h2>
</article>
```

`card.component.ts`

```ts
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-card',
  templateUrl: './card.component.html',
  styleUrl: './card.component.scss'
})
export class CardComponent {
  public readonly title = input.required<string>();
}
```

`card.component.scss`

```scss
.card {
  padding: 1rem;
}

.card__title {
  font-weight: 700;
}
```

**Right**

`card.component.html`

```html
<article class="card">
  <h2 class="card__title">{{ title() }}</h2>
</article>
```

`card.component.ts`

```ts
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-card',
  templateUrl: './card.component.html',
  styleUrl: './card.component.scss'
})
export class CardComponent {
  public readonly title = input.required<string>();
}
```

`card.component.scss`

```scss
.card {
  padding: 1rem;
}

.card__title {
  font-weight: 700;
}
```

Global stylesheets in the `styles` of the Angular build are found automatically. List a stylesheet that no build names in the `globalStyles` option.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-unstyled-classes#readme)

### `@angular-eslint/template/attributes-order`

Write attributes in this order: `*directive`, `#reference`, `[input]`, `[(twoWay)]`, plain attribute, `(output)`. Sort each group by name.

**Error**

**Options**

```json
[
  {
    "alphabetical": true,
    "order": [
      "STRUCTURAL_DIRECTIVE",
      "TEMPLATE_REFERENCE",
      "INPUT_BINDING",
      "TWO_WAY_BINDING",
      "ATTRIBUTE_BINDING",
      "OUTPUT_BINDING"
    ],
    "customGroups": []
  }
]
```

**Wrong**

```html
<input (input)="search()" type="search" [value]="query()" #box />
```

**Right**

```html
<input #box [value]="query()" type="search" (input)="search()" />
```

`eslint --fix` sorts them for you.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/attributes-order.md)

### `@angular-eslint/template/button-has-type`

Give every `<button>` a `type`. Without one it is a submit button, and a click sends the form around it.

**Error**

**Wrong**

```html
<form>
  <button (click)="addRow()">Add row</button>
</form>
```

**Right**

```html
<form>
  <button type="button" (click)="addRow()">Add row</button>
</form>
```

Use `type="submit"` for the button that sends the form.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/button-has-type.md)

### `@angular-eslint/template/conditional-complexity`

Keep conditions in the template short. Move a long one into a `computed` signal of the component and give it a name.

**Warning**

**Wrong**

`x.component.html`

```html
@if (
  order().isPaid &&
  !order().isShipped &&
  order().stock > 0 &&
  (order().isExpress || order().weight < 20)
) {
  <button type="button">Ship</button>
}
```

**Right**

`x.component.html`

```html
@if (canShip()) {
  <button type="button">Ship</button>
}
```

`x.component.ts`

```ts
import { Component, computed, input } from '@angular/core';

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
```

Each `&&`, `||`, comparison and `? :` counts as one. Wrong has six.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/conditional-complexity.md)

### `@angular-eslint/template/no-any`

Do not use `$any()`. It turns off type checking for the value. Correct the type in the component instead.

**Error**

**Wrong**

```html
<p>{{ $any(product()).discount }}</p>
```

**Right**

```html
<p>{{ product().discount }}</p>
```

If Right does not compile, add `discount` to the type of `product`.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/no-any.md)

### `@angular-eslint/template/no-duplicate-attributes`

Set each attribute, input and output only once per element. Keep the one you need and remove the other.

**Error**

**Wrong**

```html
<app-price [currency]="currency()" currency="EUR" />
```

**Right**

```html
<app-price [currency]="currency()" />
```

`class="card" [class]="theme()"` is reported too. Write `[class]="['card', theme()]"` instead.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/no-duplicate-attributes.md)

### `@angular-eslint/template/no-empty-control-flow`

Do not leave a block such as `@if` or `@else` empty. Remove it, or turn the condition around.

**Error**

**Wrong**

```html
@if (isLoading()) {
} @else {
  <app-orders />
}
```

**Right**

```html
@if (!isLoading()) {
  <app-orders />
}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/no-empty-control-flow.md)

### `@angular-eslint/template/no-inline-styles`

Put styles in the stylesheet of the component and set a class. `style`, `[style]` and `[ngStyle]` are all reported.

**Error**

**Wrong**

`x.component.html`

```html
<p style="color: red">Payment failed</p>
```

**Right**

`x.component.html`

```html
<p class="error">Payment failed</p>
```

`x.component.scss`

```scss
.error {
  color: red;
}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/no-inline-styles.md)

### `@angular-eslint/template/no-interpolation-in-attributes`

Bind an attribute with `[name]="value"` instead of `{{ }}`, also when only a part of the text changes.

**Error**

**Wrong**

```html
<a href="/orders/{{ orderId() }}">Order</a>
```

**Right**

```html
<a [href]="`/orders/${orderId()}`">Order</a>
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/no-interpolation-in-attributes.md)

### `@angular-eslint/template/no-multi-token-class-key`

Write one class name per key in a `[class]` object. Angular ignores a key with a space, so none of its classes are set.

**Error**

**Wrong**

```html
<li [class]="{ 'tab--active tab--large': isActive() }" class="tab">Orders</li>
```

**Right**

```html
<li [class]="{ 'tab--active': isActive(), 'tab--large': isActive() }" class="tab">Orders</li>
```

`[ngClass]` allows several names in one key, so split them when you replace it with `[class]`.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/no-multi-token-class-key.md)

### `@angular-eslint/template/no-nested-tags`

Do not put a `<p>` inside a `<p>` or an `<a>` inside an `<a>`. The browser closes the outer tag early, so the page differs from the template.

**Error**

**Wrong**

```html
<a href="/shoes/42">
  Red shoe
  <a href="/brands/acme">Acme</a>
</a>
```

**Right**

```html
<a href="/shoes/42">Red shoe</a>
<a href="/brands/acme">Acme</a>
```

For a `<p>` directly inside a `<p>`, the linter shows the parsing error `Unexpected closing tag "p"` instead.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/no-nested-tags.md)

### `@angular-eslint/template/no-non-null-assertion`

Do not use `!` to claim that a value exists. Use `?.`, or check the value with `@if`.

**Error**

**Wrong**

```html
<p>{{ user()!.name }}</p>
```

**Right**

```html
<p>{{ user()?.name }}</p>
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/no-non-null-assertion.md)

### `@angular-eslint/template/no-outerhtml`

Do not bind `outerHTML`. It replaces the element itself, and Angular then fails on the next change.

**Error**

**Wrong**

```html
<div [outerHTML]="description()"></div>
```

**Right**

```html
<div [innerHTML]="description()"></div>
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/no-outerhtml.md)

### `@angular-eslint/template/no-positive-tabindex`

Do not set `tabindex` above 0. Such elements come first when the user presses Tab, before the rest of the page. Put the elements in the right order in the HTML instead.

**Error**

**Wrong**

```html
<a href="/help">Help</a>
<a href="/cart" tabindex="1">Cart</a>
```

**Right**

```html
<a href="/cart">Cart</a>
<a href="/help">Help</a>
```

Use `tabindex="0"` to make an element reachable that is not by itself, such as a `<div>`.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/no-positive-tabindex.md)

### `@angular-eslint/template/prefer-at-else`

Use `@else` instead of a second `@if` with the opposite condition.

**Error**

**Wrong**

```html
@if (isPaid()) {
  <p>Paid</p>
}
@if (!isPaid()) {
  <p>Open</p>
}
```

**Right**

```html
@if (isPaid()) {
  <p>Paid</p>
} @else {
  <p>Open</p>
}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/prefer-at-else.md)

### `@angular-eslint/template/prefer-at-empty`

Show the text for an empty list in an `@empty` block after `@for`, not in a separate `@if`.

**Error**

**Wrong**

```html
@for (order of orders(); track order.id) {
  <p>{{ order.name }}</p>
}
@if (orders().length === 0) {
  <p>No orders yet</p>
}
```

**Right**

```html
@for (order of orders(); track order.id) {
  <p>{{ order.name }}</p>
} @empty {
  <p>No orders yet</p>
}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/prefer-at-empty.md)

### `@angular-eslint/template/prefer-built-in-pipes`

Change the case of text with a pipe such as `uppercase` or `lowercase`, not with a method. A pipe runs only when its value changes.

**Error**

**Wrong**

```html
<p>{{ country().toUpperCase() }}</p>
```

**Right**

```html
<p>{{ country() | uppercase }}</p>
```

Add `UpperCasePipe` to the `imports` of the component.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/prefer-built-in-pipes.md)

### `@angular-eslint/template/prefer-class-binding`

Use `[class.name]` or `[class]` instead of `[ngClass]`. Both are part of Angular templates and need no import.

**Error**

**Wrong**

```html
<li [ngClass]="{ 'tab--active': isActive() }" class="tab">Orders</li>
```

**Right**

```html
<li [class.tab--active]="isActive()" class="tab">Orders</li>
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/prefer-class-binding.md)

### `@angular-eslint/template/prefer-contextual-for-variables`

Use `$index`, `$first`, `$last`, `$even`, `$odd` and `$count` directly in a `@for` block. Do not give them another name or calculate them yourself.

**Error**

**Wrong**

```html
@for (step of steps(); track step.id; let i = $index) {
  <p>{{ i + 1 }}. {{ step.name }}</p>
}
```

**Right**

```html
@for (step of steps(); track step.id) {
  <p>{{ $index + 1 }}. {{ step.name }}</p>
}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/prefer-contextual-for-variables.md)

### `@angular-eslint/template/prefer-let-for-async-pipe`

Put the result of an `async` pipe in a `@let` when you need it more than once. Each `async` pipe subscribes again, which can send a request twice.

**Error**

**Wrong**

```html
<h2>{{ (user$ | async)?.name }}</h2>
<p>{{ (user$ | async)?.email }}</p>
```

**Right**

```html
@let user = user$ | async;
<h2>{{ user?.name }}</h2>
<p>{{ user?.email }}</p>
```

Two pipes in different views, such as one inside an `@if` block and one outside, are not reported.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/prefer-let-for-async-pipe.md)

### `@angular-eslint/template/prefer-ngsrc`

Use `ngSrc` instead of `src` on images. Angular then loads them lazily and reserves their space on the page.

**Error**

Off in `index.html`

**Wrong**

```html
<img alt="Red shoe" height="200" src="/red-shoe.jpg" width="300" />
```

**Right**

```html
<img alt="Red shoe" height="200" ngSrc="/red-shoe.jpg" width="300" />
```

Add `NgOptimizedImage` to the `imports` of the component. `ngSrc` needs `width` and `height`, or `fill`.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/prefer-ngsrc.md)

### `@angular-eslint/template/prefer-self-closing-tags`

Close components without content with `/>`. Native elements such as `<div></div>` are not checked.

**Error**

**Wrong**

```html
<app-cart [items]="items()"></app-cart>
```

**Right**

```html
<app-cart [items]="items()" />
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/prefer-self-closing-tags.md)

### `@angular-eslint/template/prefer-static-string-properties`

Write a fixed text as a plain attribute, without square brackets. Angular then does not check it for changes.

**Error**

**Wrong**

```html
<app-badge [label]="'New'" />
```

**Right**

```html
<app-badge label="New" />
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/prefer-static-string-properties.md)

### `@angular-eslint/template/prefer-style-binding`

Use `[style.property]` instead of `[ngStyle]`. It is part of Angular templates and needs no import.

**Error**

**Wrong**

```html
<div [ngStyle]="{ 'width.%': progress() }"></div>
```

**Right**

```html
<div [style.width.%]="progress()"></div>
```

`no-inline-styles` reports both sides. Use a class where you can. For a value that only exists at runtime, put `<!-- eslint-disable-next-line @angular-eslint/template/no-inline-styles -->` above the element.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/prefer-style-binding.md)

### `@angular-eslint/template/prefer-template-literal`

Build text with a template literal instead of `+`.

**Error**

**Wrong**

```html
<p>{{ 'Hello ' + name() + '!' }}</p>
```

**Right**

```html
<p>{{ `Hello ${name()}!` }}</p>
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/prefer-template-literal.md)

### `@angular-eslint/template/require-switch-default`

End every `@switch` with `@default never;` or a `@default` block. Without one, a value that has no `@case` shows nothing, and no error tells you.

**Error**

**Wrong**

```html
@switch (status()) {
  @case ('open') {
    <p>Open</p>
  }
  @case ('paid') {
    <p>Paid</p>
  }
}
```

**Right**

```html
@let current = status();
@switch (current) {
  @case ('open') {
    <p>Open</p>
  }
  @case ('paid') {
    <p>Paid</p>
  }
  @default never;
}
```

With `@default never;`, the build fails when a value of the type has no `@case`. A signal needs the `@let`, because Angular cannot narrow a call. For a union of objects, as in `@switch (item.kind)`, write `@default never(item);`. For a plain `string`, use `@default { … }`. To show nothing on purpose, put a comment in the block, because `no-empty-control-flow` reports an empty one.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/require-switch-default.md)

### `@angular-eslint/template/use-track-by-function`

Tell Angular how to recognize each item of a list, so it keeps the elements of unchanged items. `@for` does this with `track`.

**Error**

**Wrong**

```html
<li *ngFor="let order of orders()">{{ order.name }}</li>
```

**Right**

```html
@for (order of orders(); track order.id) {
  <li>{{ order.name }}</li>
}
```

With `*ngFor`, add `; trackBy: trackById` and a method `trackById` that returns the ID. `prefer-control-flow` still reports `*ngFor`.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/use-track-by-function.md)

### `max-lines`

**Error**

**Options**

```json
[
  {
    "max": 150,
    "skipBlankLines": true,
    "skipComments": true
  }
]
```

[Full entry on the Base page](base.md#max-lines)

## From angular-eslint `templateAccessibility`

### `@angular-eslint/template/alt-text`

Give every image an `alt` text that says what it shows. Screen readers read it out.

**Error**

**Wrong**

```html
<img height="200" ngSrc="/red-shoe.jpg" width="300" />
```

**Right**

```html
<img alt="Red running shoe" height="200" ngSrc="/red-shoe.jpg" width="300" />
```

Write `alt=""` for an image that is only decoration, so screen readers skip it.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/alt-text.md)

### `@angular-eslint/template/click-events-have-key-events`

Make everything that can be clicked work with the keyboard too. Use a `<button>`, which does this by itself, or add a `keydown`, `keyup` or `keypress` handler.

**Error**

**Wrong**

```html
<div (click)="openCart()">Cart</div>
```

**Right**

```html
<button type="button" (click)="openCart()">Cart</button>
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/click-events-have-key-events.md)

### `@angular-eslint/template/elements-content`

Put text in every heading, link and button, or give it an `aria-label`. Without it a screen reader only says "button".

**Error**

**Wrong**

```html
<button class="close-icon" type="button" (click)="close()"></button>
```

**Right**

```html
<button
  aria-label="Close"
  class="close-icon"
  type="button"
  (click)="close()"
></button>
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/elements-content.md)

### `@angular-eslint/template/interactive-supports-focus`

Make every element with a click or key handler reachable with the Tab key. Add `tabindex="0"`, or use a `<button>`.

**Error**

**Wrong**

```html
<div role="button" (click)="openCart()" (keydown.enter)="openCart()">Cart</div>
```

**Right**

```html
<div
  role="button"
  tabindex="0"
  (click)="openCart()"
  (keydown.enter)="openCart()"
>
  Cart
</div>
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/interactive-supports-focus.md)

### `@angular-eslint/template/label-has-associated-control`

Connect every `<label>` to its form field. Set `for` to the `id` of the field, or put the field inside the label.

**Error**

**Wrong**

```html
<label>Email</label>
<input id="email" type="email" />
```

**Right**

```html
<label for="email">Email</label>
<input id="email" type="email" />
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/label-has-associated-control.md)

### `@angular-eslint/template/mouse-events-have-key-events`

Add `focus` next to `mouseover` and `blur` next to `mouseout`, so keyboard users get the same result as mouse users.

**Error**

**Wrong**

```html
<button type="button" (mouseout)="hideHint()" (mouseover)="showHint()">
  Delivery
</button>
```

**Right**

```html
<button
  type="button"
  (blur)="hideHint()"
  (focus)="showHint()"
  (mouseout)="hideHint()"
  (mouseover)="showHint()"
>
  Delivery
</button>
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/mouse-events-have-key-events.md)

### `@angular-eslint/template/no-autofocus`

Do not use `autofocus`. It moves the focus when the page opens, and screen reader users miss everything before the field.

**Error**

**Wrong**

```html
<input aria-label="Search" autofocus type="search" />
```

**Right**

```html
<input aria-label="Search" type="search" />
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/no-autofocus.md)

### `@angular-eslint/template/no-distracting-elements`

Do not use `<marquee>` or `<blink>`. Moving text is hard to read, and both elements are outdated.

**Error**

**Wrong**

```html
<marquee>Sale ends today</marquee>
```

**Right**

```html
<p>Sale ends today</p>
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/no-distracting-elements.md)

### `@angular-eslint/template/role-has-required-aria`

Add the ARIA attributes that a `role` needs. A checkbox, for example, must say whether it is checked.

**Error**

**Wrong**

```html
<span role="checkbox" tabindex="0">Gift wrap</span>
```

**Right**

```html
<span [attr.aria-checked]="isGift()" role="checkbox" tabindex="0">Gift wrap</span>
```

The message names the missing attributes. `<input type="checkbox">` needs no role and no ARIA attribute.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/role-has-required-aria.md)

### `@angular-eslint/template/table-scope`

Use `scope` only on `<th>`. If the cell is a heading, change `<td>` to `<th>`. If not, remove `scope`.

**Error**

**Wrong**

```html
<table>
  <tr>
    <td scope="row">Price</td>
    <td>{{ price() }}</td>
  </tr>
</table>
```

**Right**

```html
<table>
  <tr>
    <th scope="row">Price</th>
    <td>{{ price() }}</td>
  </tr>
</table>
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/table-scope.md)

### `@angular-eslint/template/valid-aria`

Use only ARIA attributes that exist, with values they allow. Browsers ignore a misspelled name without an error.

**Error**

**Wrong**

```html
<h2 id="filters">Filters</h2>
<section aria-labeledby="filters">{{ filterText() }}</section>
```

**Right**

```html
<h2 id="filters">Filters</h2>
<section aria-labelledby="filters">{{ filterText() }}</section>
```

The correct name has a double `l`: `labelledby`.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/valid-aria.md)

## From angular-eslint `templateRecommended`

### `@angular-eslint/template/banana-in-box`

Write a two-way binding as `[(value)]`, with the round brackets inside the square ones. `([value])` only listens for an output with the name `[value]`.

**Error**

**Wrong**

```html
<app-rating ([value])="rating" />
```

**Right**

```html
<app-rating [(value)]="rating" />
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/banana-in-box.md)

### `@angular-eslint/template/eqeqeq`

Compare with `===` and `!==`. `==` and `!=` convert the values first, so `0` equals an empty text.

**Error**

**Wrong**

```html
@if (quantity() == 0) {
  <p>Sold out</p>
}
```

**Right**

```html
@if (quantity() === 0) {
  <p>Sold out</p>
}
```

Comparisons with `null` and `undefined` are reported too. `value != null` checks for both, so write `value !== null && value !== undefined` when both can occur.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/eqeqeq.md)

### `@angular-eslint/template/no-negated-async`

Compare the result of the `async` pipe with a value instead of negating it. The pipe returns `null` until the first value arrives, and `!` treats that like `false`.

**Error**

**Wrong**

```html
@if (!(isLoggedIn$ | async)) {
  <a href="/login">Log in</a>
}
```

**Right**

```html
@if ((isLoggedIn$ | async) === false) {
  <a href="/login">Log in</a>
}
```

Wrong can show the link for a moment to users who are logged in. Right waits for the first value.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/no-negated-async.md)

### `@angular-eslint/template/prefer-control-flow`

Use the built-in blocks `@if`, `@for` and `@switch` instead of `*ngIf`, `*ngFor` and `[ngSwitch]`.

**Error**

**Wrong**

```html
<p *ngIf="error()">{{ error() }}</p>
```

**Right**

```html
@if (error()) {
  <p>{{ error() }}</p>
}
```

`ng generate @angular/core:control-flow` rewrites the templates of a whole project.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin-template/docs/rules/prefer-control-flow.md)
