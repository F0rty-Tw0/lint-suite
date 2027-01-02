# Angular

<!-- Generated file. Edit the examples in shared/rule-docs/src/examples, then run: pnpm exec nx run rule-docs:generate -->

This preset checks Angular code in `.ts` files. It also makes inline templates available to the `angularTemplate` preset.

- [Rules added by lint-suite](#rules-added-by-lint-suite)
- [From angular-eslint `tsRecommended`](#from-angular-eslint-tsrecommended)

## Rules added by lint-suite

### `lint-suite-angular/no-unused-angular-fields`

Delete fields and methods of a component or directive that nothing reads, or use them in the class, the template or `host`.

**Error**

**Wrong**

```ts
import { Component, signal } from '@angular/core';

@Component({ selector: 'app-cart', template: '{{ total() }}' })
export class Cart {
  protected readonly total = signal(0);
  protected readonly discount = signal(0);
}
```

**Right**

```ts
import { Component, signal } from '@angular/core';

@Component({ selector: 'app-cart', template: '{{ total() }}' })
export class Cart {
  protected readonly total = signal(0);
}
```

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-unused-angular-fields#readme)

### `local/component-folder`

Give each component with a template or style file of the same name a folder of its own, with the name of its file. A component that is alone in its layer folder may stay there.

**Error**

**Wrong**

`src/app/orders/ui/order-card.component.ts`

```ts
import { Component } from '@angular/core';

@Component({ selector: 'app-order-card', templateUrl: './order-card.component.html' })
export class OrderCardComponent {}
```

`src/app/orders/ui/order-card.component.html`

```html
<p>Card</p>
```

`src/app/orders/ui/order-list.component.ts`

```ts
import { Component } from '@angular/core';

@Component({ selector: 'app-order-list', templateUrl: './order-list.component.html' })
export class OrderListComponent {}
```

`src/app/orders/ui/order-list.component.html`

```html
<p>List</p>
```

**Right**

`src/app/orders/ui/order-card/order-card.component.ts`

```ts
import { Component } from '@angular/core';

@Component({ selector: 'app-order-card', templateUrl: './order-card.component.html' })
export class OrderCardComponent {}
```

`src/app/orders/ui/order-card/order-card.component.html`

```html
<p>Card</p>
```

`src/app/orders/ui/order-list/order-list.component.ts`

```ts
import { Component } from '@angular/core';

@Component({ selector: 'app-order-list', templateUrl: './order-list.component.html' })
export class OrderListComponent {}
```

`src/app/orders/ui/order-list/order-list.component.html`

```html
<p>List</p>
```

Services, directives and components with an inline template may stand beside the folders. So may components that only share a style file. With the option `requireFolder`, a component that is alone needs the folder too.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/component-folder#readme)

### `local/no-component-tag-query`

Do not look for another component in the DOM by its tag. Use `viewChild()`, an input or output, or a method on a shared service.

**Error**

**Wrong**

```ts
export const focusLanguages = (page: Document): void => {
  page.querySelector<HTMLSelectElement>('app-language-menu select')?.focus();
};
```

**Right**

```ts
export const focusFirstButton = (page: Document): void => {
  page.querySelector<HTMLButtonElement>('.toolbar__button')?.focus();
};
```

When somebody renames the selector of the component, the lookup finds nothing, and no test or type error tells. Tests and page objects are not checked.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-component-tag-query#readme)

### `local/no-public-writable-signal`

Keep a writable signal of a service private. Give out `asReadonly()`, and change the value in a method of the service.

**Error**

**Wrong**

```ts
import { Service, signal } from '@angular/core';

@Service()
export class CartService {
  public readonly count = signal(0);
}
```

**Right**

```ts
import { Service, signal } from '@angular/core';

@Service()
export class CartService {
  private readonly items = signal(0);

  public readonly count = this.items.asReadonly();

  public add(): void {
    this.items.update((items) => items + 1);
  }
}
```

A public `ResourceRef`, such as the result of `rxResource()`, is writable too. Components and directives are not checked.

[Rule documentation](https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-public-writable-signal#readme)

### `@angular-eslint/component-max-inline-declarations`

Move an inline template or inline styles with more than 3 lines to a file of their own.

**Error**

Off in `*.spec.ts`, `*.stories.ts`

**Wrong**

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-card',
  template: `
    <h2>Room</h2>
    <p>Two beds</p>
    <p>Sea view</p>
    <p>Free</p>
  `
})
export class Card {}
```

**Right**

`src/app/card.component.ts`

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-card',
  templateUrl: './card.component.html'
})
export class Card {}
```

`src/app/card.component.html`

```html
<h2>Room</h2>
<p>Two beds</p>
<p>Sea view</p>
<p>Free</p>
```

Animations may have 15 lines. Tests, stories, stubs and mocks are not checked.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/component-max-inline-declarations.md)

### `@angular-eslint/computed-must-return`

Return a value from the function you pass to `computed()`. Without `return`, the signal is always `undefined`.

**Error**

**Wrong**

```ts
import { computed, signal } from '@angular/core';

const prices = signal([5, 10]);

export const itemCount = computed(() => {
  prices().length;
});
```

**Right**

```ts
import { computed, signal } from '@angular/core';

const prices = signal([5, 10]);

export const itemCount = computed(() => {
  return prices().length;
});
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/computed-must-return.md)

### `@angular-eslint/consistent-component-styles`

Write one style file as `styleUrl` and one inline style as a string, not as a list.

**Error**

**Wrong**

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-card',
  template: '<p>Card</p>',
  styles: ['p { color: red }']
})
export class Card {}
```

**Right**

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-card',
  template: '<p>Card</p>',
  styles: 'p { color: red }'
})
export class Card {}
```

ESLint can fix this for you. A list with two or more entries is allowed.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/consistent-component-styles.md)

### `@angular-eslint/inject-at-top`

Declare `inject()` fields first. Fields get their value from top to bottom, so a field above cannot use the service yet.

**Error**

**Wrong**

```ts
import { Component, inject, input } from '@angular/core';

import { CartStorage } from './cart-storage';

@Component({ selector: 'app-basket', template: '{{ id() }}' })
export class Basket {
  public readonly id = input(0);
  private readonly storage = inject(CartStorage);

  protected clear(): void {
    this.storage.clear();
  }
}
```

**Right**

```ts
import { Component, inject, input } from '@angular/core';

import { CartStorage } from './cart-storage';

@Component({ selector: 'app-basket', template: '{{ id() }}' })
export class Basket {
  private readonly storage = inject(CartStorage);
  public readonly id = input(0);

  protected clear(): void {
    this.storage.clear();
  }
}
```

The order of this preset is: `inject()`, then inputs, outputs and models, then the other fields, then the constructor. A field that reads from an injected one, such as `isOnline = this.device.isOnline`, is one of the other fields.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/inject-at-top.md)

### `@angular-eslint/no-async-lifecycle-method`

Do not make a lifecycle method `async`, because Angular does not wait for it. Move the async work into its own method.

**Error**

**Wrong**

```ts
import { Component, signal, type OnInit } from '@angular/core';

@Component({ selector: 'app-terms', template: '{{ text() }}' })
export class Terms implements OnInit {
  protected readonly text = signal('Loading');

  public async ngOnInit(): Promise<void> {
    const response = await fetch('/terms.txt');

    this.text.set(await response.text());
  }
}
```

**Right**

```ts
import { Component, signal, type OnInit } from '@angular/core';

@Component({ selector: 'app-terms', template: '{{ text() }}' })
export class Terms implements OnInit {
  protected readonly text = signal('Loading');

  public ngOnInit(): void {
    void this.load();
  }

  private async load(): Promise<void> {
    const response = await fetch('/terms.txt');

    this.text.set(await response.text());
  }
}
```

Angular renders before the text is there in both versions, so the template needs a value for that time, such as `Loading`.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/no-async-lifecycle-method.md)

### `@angular-eslint/no-developer-preview`

Do not use functions and types that Angular marks as developer preview, because any release may change them.

**Warning**

**Wrong**

```ts
import {
  type ApplicationConfig,
  provideCheckNoChangesConfig,
  provideZonelessChangeDetection
} from '@angular/core';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideCheckNoChangesConfig({ exhaustive: true })
  ]
};
```

**Right**

```ts
import {
  type ApplicationConfig,
  provideZonelessChangeDetection
} from '@angular/core';

export const appConfig: ApplicationConfig = {
  providers: [provideZonelessChangeDetection()]
};
```

Which functions are in developer preview depends on your Angular version. Hover over the name in your editor to check.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/no-developer-preview.md)

### `@angular-eslint/no-duplicates-in-metadata-arrays`

List each entry only once in arrays such as `imports` and `providers`.

**Error**

**Wrong**

```ts
import { Component } from '@angular/core';

import { CartItem } from './cart-item';

@Component({
  selector: 'app-cart',
  imports: [CartItem, CartItem],
  template: '<app-cart-item />'
})
export class Cart {}
```

**Right**

```ts
import { Component } from '@angular/core';

import { CartItem } from './cart-item';

@Component({
  selector: 'app-cart',
  imports: [CartItem],
  template: '<app-cart-item />'
})
export class Cart {}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/no-duplicates-in-metadata-arrays.md)

### `@angular-eslint/no-experimental`

Do not use functions and types that are marked as experimental, because any release may change or remove them.

**Warning**

**Wrong**

```ts
import { Component, debounced, signal } from '@angular/core';

@Component({
  selector: 'app-search',
  template: '<input #box (input)="query.set(box.value)" /> {{ slowQuery() }}'
})
export class Search {
  protected readonly query = signal('');
  protected readonly slowQuery = debounced(this.query, 300).value;
}
```

**Right**

```ts
import { Component, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime } from 'rxjs';

@Component({
  selector: 'app-search',
  template: '<input #box (input)="query.set(box.value)" /> {{ slowQuery() }}'
})
export class Search {
  protected readonly query = signal('');
  protected readonly slowQuery = toSignal(
    toObservable(this.query).pipe(debounceTime(300)),
    { initialValue: '' }
  );
}
```

Which functions are experimental depends on your Angular version. Hover over the name in your editor to check.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/no-experimental.md)

### `@angular-eslint/no-forward-ref`

Do not use `forwardRef()`. It often hides two classes that need each other.

**Error**

**Wrong**

```ts
import { Component, forwardRef, inject, Service } from '@angular/core';

@Component({ selector: 'app-door', template: '{{ key.code }}' })
export class Door {
  protected readonly key = inject(forwardRef(() => Key));
}

@Service()
export class Key {
  public readonly code = 7;
}
```

**Right**

```ts
import { Component, inject, Service } from '@angular/core';

@Service()
export class Key {
  public readonly code = 7;
}

@Component({ selector: 'app-door', template: '{{ key.code }}' })
export class Door {
  protected readonly key = inject(Key);
}
```

A form control that provides itself needs no `forwardRef()` either: write `useExisting: TextInput`.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/no-forward-ref.md)

### `@angular-eslint/no-global-document`

Use `inject(DOCUMENT)` instead of the global `document` in components, directives, pipes and services. The global does not exist when Angular renders on the server.

**Error**

**Wrong**

```ts
import { Service } from '@angular/core';

@Service()
export class PageTitle {
  public set(title: string): void {
    document.title = title;
  }
}
```

**Right**

```ts
import { DOCUMENT, Service, inject } from '@angular/core';

@Service()
export class PageTitle {
  private readonly document = inject(DOCUMENT);

  public set(title: string): void {
    this.document.title = title;
  }
}
```

Code inside `afterNextRender()` or an `isPlatformBrowser()` check is reported too.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/no-global-document.md)

### `@angular-eslint/no-implicit-take-until-destroyed`

Pass a `DestroyRef` to `takeUntilDestroyed()` outside a constructor or field initializer. Without it, Angular throws an error there.

**Error**

**Wrong**

```ts
import { Component, type OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';

@Component({ selector: 'app-clock', template: '' })
export class Clock implements OnInit {
  public ngOnInit(): void {
    interval(1000).pipe(takeUntilDestroyed()).subscribe();
  }
}
```

**Right**

```ts
import { Component, DestroyRef, inject, type OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';

@Component({ selector: 'app-clock', template: '' })
export class Clock implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  public ngOnInit(): void {
    interval(1000).pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
  }
}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/no-implicit-take-until-destroyed.md)

### `@angular-eslint/no-lifecycle-call`

Do not call lifecycle methods such as `ngOnInit()` yourself. Move the shared code into its own method and call that.

**Error**

**Wrong**

```ts
import { Component, signal, type OnInit } from '@angular/core';

@Component({
  selector: 'app-clock',
  template: '<button (click)="refresh()">{{ time() }}</button>'
})
export class Clock implements OnInit {
  protected readonly time = signal('');

  public ngOnInit(): void {
    this.time.set(new Date().toLocaleTimeString());
  }

  protected refresh(): void {
    this.ngOnInit();
  }
}
```

**Right**

```ts
import { Component, signal, type OnInit } from '@angular/core';

@Component({
  selector: 'app-clock',
  template: '<button (click)="refresh()">{{ time() }}</button>'
})
export class Clock implements OnInit {
  protected readonly time = signal('');

  public ngOnInit(): void {
    this.refresh();
  }

  protected refresh(): void {
    this.time.set(new Date().toLocaleTimeString());
  }
}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/no-lifecycle-call.md)

### `@angular-eslint/no-pipe-impure`

Do not set `pure: false`. Such a pipe runs at every change detection, also when its input is the same.

**Error**

**Wrong**

```ts
import { Pipe, type PipeTransform } from '@angular/core';

@Pipe({ name: 'openRooms', pure: false })
export class OpenRoomsPipe implements PipeTransform {
  public transform(rooms: readonly string[]): string[] {
    return rooms.filter(Boolean);
  }
}
```

**Right**

```ts
import { Pipe, type PipeTransform } from '@angular/core';

@Pipe({ name: 'openRooms' })
export class OpenRoomsPipe implements PipeTransform {
  public transform(rooms: readonly string[]): string[] {
    return rooms.filter(Boolean);
  }
}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/no-pipe-impure.md)

### `@angular-eslint/no-queries-metadata-property`

Declare a query as a field with `viewChild()` or `contentChild()`, not in `queries` of the decorator.

**Error**

**Wrong**

```ts
import { Component, ViewChild, type ElementRef } from '@angular/core';

@Component({
  selector: 'app-name',
  template: '<input #field />',
  queries: { field: new ViewChild('field') }
})
export class Name {
  public field?: ElementRef<HTMLInputElement>;
}
```

**Right**

```ts
import { Component, viewChild, type ElementRef } from '@angular/core';

@Component({ selector: 'app-name', template: '<input #field />' })
export class Name {
  public readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');
}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/no-queries-metadata-property.md)

### `@angular-eslint/no-uncalled-signals`

Call a signal to get its value before you test or compare it. The signal itself is a function, so it is always truthy.

**Error**

**Wrong**

```ts
import { signal } from '@angular/core';

const isOpen = signal(false);

export const menuLabel = (): string => (isOpen ? 'Close' : 'Open');
```

**Right**

```ts
import { signal } from '@angular/core';

const isOpen = signal(false);

export const menuLabel = (): string => (isOpen() ? 'Close' : 'Open');
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/no-uncalled-signals.md)

### `@angular-eslint/prefer-host-metadata-property`

Write host bindings and listeners in the `host` property of the decorator instead of `@HostBinding()` and `@HostListener()`.

**Error**

**Wrong**

```ts
import { Directive, HostListener } from '@angular/core';

@Directive({ selector: '[appPrint]' })
export class Print {
  @HostListener('click')
  protected print(): void {
    window.print();
  }
}
```

**Right**

```ts
import { Directive } from '@angular/core';

@Directive({ selector: '[appPrint]', host: { '(click)': 'print()' } })
export class Print {
  protected print(): void {
    window.print();
  }
}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/prefer-host-metadata-property.md)

### `@angular-eslint/prefer-output-emitter-ref`

Create outputs with the `output()` function instead of `@Output()` and `EventEmitter`.

**Warning**

**Wrong**

```ts
import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-search',
  template: '<button (click)="cleared.emit()">Clear</button>'
})
export class Search {
  @Output() public readonly cleared = new EventEmitter<void>();
}
```

**Right**

```ts
import { Component, output } from '@angular/core';

@Component({
  selector: 'app-search',
  template: '<button (click)="cleared.emit()">Clear</button>'
})
export class Search {
  public readonly cleared = output();
}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/prefer-output-emitter-ref.md)

### `@angular-eslint/prefer-output-readonly`

Make every output `readonly`, so no code can replace it.

**Warning**

**Wrong**

```ts
import { Component, output } from '@angular/core';

@Component({
  selector: 'app-search',
  template: '<button (click)="cleared.emit()">Clear</button>'
})
export class Search {
  public cleared = output();
}
```

**Right**

```ts
import { Component, output } from '@angular/core';

@Component({
  selector: 'app-search',
  template: '<button (click)="cleared.emit()">Clear</button>'
})
export class Search {
  public readonly cleared = output();
}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/prefer-output-readonly.md)

### `@angular-eslint/prefer-service-decorator`

Write `@Service()` instead of `@Injectable({ providedIn: 'root' })`. It means the same and is shorter.

**Error**

**Wrong**

```ts
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class CartStorage {}
```

**Right**

```ts
import { Service } from '@angular/core';

@Service()
export class CartStorage {}
```

ESLint can fix this for you. Change constructor parameters to `inject()` first, because Angular does not allow them with `@Service()` (NG2028). `@Service()` needs Angular 22. Another `providedIn`, such as `platform`, and metadata such as `useClass` are not reported.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/prefer-service-decorator.md)

### `@angular-eslint/prefer-signal-model`

Use one `model()` instead of an `input()` and an `output()` with the same name plus `Change`.

**Error**

**Wrong**

```ts
import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-quantity',
  template: '<button (click)="add()">{{ quantity() }}</button>'
})
export class Quantity {
  public readonly quantity = input(1);
  public readonly quantityChange = output<number>();

  protected add(): void {
    this.quantityChange.emit(this.quantity() + 1);
  }
}
```

**Right**

```ts
import { Component, model } from '@angular/core';

@Component({
  selector: 'app-quantity',
  template: '<button (click)="add()">{{ quantity() }}</button>'
})
export class Quantity {
  public readonly quantity = model(1);

  protected add(): void {
    this.quantity.set(this.quantity() + 1);
  }
}
```

Parents keep the same binding: `[(quantity)]="count"`.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/prefer-signal-model.md)

### `@angular-eslint/prefer-signals`

Use signal functions such as `input()` and `viewChild()` instead of `@Input()` and `@ViewChild()`, and make every signal field `readonly`.

**Error**

**Wrong**

```ts
import { Component, Input } from '@angular/core';

@Component({ selector: 'app-price', template: '{{ amount }} EUR' })
export class Price {
  @Input() public amount = 0;
}
```

**Right**

```ts
import { Component, input } from '@angular/core';

@Component({ selector: 'app-price', template: '{{ amount() }} EUR' })
export class Price {
  public readonly amount = input(0);
}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/prefer-signals.md)

### `@angular-eslint/reactive-context-must-read-signal`

Read at least one signal inside `computed()`, `linkedSignal()` and `effect()`. Without one, they never run again when the data changes.

**Error**

**Wrong**

```ts
import { computed } from '@angular/core';

let quantity = 1;

export const total = computed(() => quantity * 20);

export const addOne = (): void => {
  quantity += 1;
};
```

**Right**

```ts
import { computed, signal } from '@angular/core';

const quantity = signal(1);

export const total = computed(() => quantity() * 20);

export const addOne = (): void => {
  quantity.update((current) => current + 1);
};
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/reactive-context-must-read-signal.md)

### `@angular-eslint/relative-url-prefix`

Start the paths in `templateUrl` and `styleUrl` with `./` or `../`.

**Error**

**Wrong**

`x.ts`

```ts
import { Component } from '@angular/core';

@Component({ selector: 'app-cart', templateUrl: 'cart.html' })
export class Cart {}
```

`cart.html`

```html
<h2>Cart</h2>
```

**Right**

`x.ts`

```ts
import { Component } from '@angular/core';

@Component({ selector: 'app-cart', templateUrl: './cart.html' })
export class Cart {}
```

`cart.html`

```html
<h2>Cart</h2>
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/relative-url-prefix.md)

### `@angular-eslint/require-lifecycle-on-prototype`

Write lifecycle hooks as methods, not as fields with an arrow function. Angular looks for them on the class and does not call a field.

**Error**

**Wrong**

```ts
import { Directive } from '@angular/core';

@Directive({ selector: '[appLockScroll]' })
export class LockScroll {
  public ngOnInit = (): void => {
    document.body.style.overflow = 'hidden';
  };
}
```

**Right**

```ts
import { Directive, type OnInit } from '@angular/core';

@Directive({ selector: '[appLockScroll]' })
export class LockScroll implements OnInit {
  public ngOnInit(): void {
    document.body.style.overflow = 'hidden';
  }
}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/require-lifecycle-on-prototype.md)

### `@angular-eslint/sort-lifecycle-methods`

Write the lifecycle methods of a component in the order Angular calls them, such as `ngOnInit` before `ngOnDestroy`.

**Warning**

**Wrong**

```ts
import { Component, type OnDestroy, type OnInit } from '@angular/core';

@Component({ selector: 'app-dialog', template: '<ng-content />' })
export class Dialog implements OnInit, OnDestroy {
  public ngOnDestroy(): void {
    document.body.style.overflow = '';
  }

  public ngOnInit(): void {
    document.body.style.overflow = 'hidden';
  }
}
```

**Right**

```ts
import { Component, type OnDestroy, type OnInit } from '@angular/core';

@Component({ selector: 'app-dialog', template: '<ng-content />' })
export class Dialog implements OnInit, OnDestroy {
  public ngOnInit(): void {
    document.body.style.overflow = 'hidden';
  }

  public ngOnDestroy(): void {
    document.body.style.overflow = '';
  }
}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/sort-lifecycle-methods.md)

### `@angular-eslint/use-component-selector`

Give every component a `selector`, also the ones you open only through a route.

**Error**

**Wrong**

```ts
import { Component } from '@angular/core';

@Component({ template: '<h1>Checkout</h1>' })
export class Checkout {}
```

**Right**

```ts
import { Component } from '@angular/core';

@Component({ selector: 'app-checkout', template: '<h1>Checkout</h1>' })
export class Checkout {}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/use-component-selector.md)

### `@angular-eslint/use-component-view-encapsulation`

Do not use `ViewEncapsulation.None`. It makes the styles of the component global.

**Error**

**Wrong**

```ts
import { Component, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'app-card',
  template: '<p>Card</p>',
  styles: 'p { color: red }',
  encapsulation: ViewEncapsulation.None
})
export class Card {}
```

**Right**

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-card',
  template: '<p>Card</p>',
  styles: 'p { color: red }'
})
export class Card {}
```

Put styles for the whole app in the global stylesheet.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/use-component-view-encapsulation.md)

### `@angular-eslint/use-injectable-provided-in`

Do not write `@Injectable()` without `providedIn`, so a service that nothing uses is left out of the build. For a service of the whole app, use `@Service()`.

**Error**

**Wrong**

```ts
import { Injectable } from '@angular/core';

@Injectable()
export class CartStorage {}
```

**Right**

```ts
import { Service } from '@angular/core';

@Service()
export class CartStorage {}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/use-injectable-provided-in.md)

### `@typescript-eslint/no-restricted-types`

Put route guards and resolvers in the `feature` folder. They belong to the pages, not to the rules of your domain.

**Error**

Off in `*.ts`, `*.spec.ts`, `*.stories.ts`, `*.action.ts`, `feature/*.ts`, `main.ts`, `src/*.routes.ts`, `src/app/feature/*.ts`, `src/app/feature/*/*.ts`, `src/app/feature/*/*/*.ts`

**Options**

```json
[
  {
    "types": {
      "CanActivateFn": {
        "message": "A route guard or resolver belongs below feature/; call domain logic from there."
      },
      "CanActivateChildFn": {
        "message": "A route guard or resolver belongs below feature/; call domain logic from there."
      },
      "CanDeactivateFn": {
        "message": "A route guard or resolver belongs below feature/; call domain logic from there."
      },
      "CanMatchFn": {
        "message": "A route guard or resolver belongs below feature/; call domain logic from there."
      },
      "ResolveFn": {
        "message": "A route guard or resolver belongs below feature/; call domain logic from there."
      }
    }
  }
]
```

**Wrong**

`src/app/domain-logic/cart.guard.ts`

```ts
import type { CanActivateFn } from '@angular/router';

export const cartGuard: CanActivateFn = () => true;
```

**Right**

`src/app/feature/cart.guard.ts`

```ts
import type { CanActivateFn } from '@angular/router';

export const cartGuard: CanActivateFn = () => true;
```

The rule finds `CanActivateFn`, `CanActivateChildFn`, `CanDeactivateFn`, `CanMatchFn` and `ResolveFn`. It checks `src/app/` and the folders `domain-logic/`, `data-access/`, `ui/`, `utils/` and `common/` below `src/`. A folder that starts with `feature-` counts as `feature/`. A guard in no layer folder of a library, such as `src/lib/cart.guard.ts`, is not reported, because the whole library may lie in `feature/`. A guard without a type inside the routes array is not found. Tests, stories, stubs and mocks are not checked.

[Rule documentation](https://typescript-eslint.io/rules/no-restricted-types/)

### `no-restricted-globals`

Do not read `window` and other browser objects from the global scope, because they do not exist during server-side rendering. Keep `inject(DOCUMENT)` in a field or constant, then read them from its `defaultView`.

**Error**

Off in `*.ts`, `*.spec.ts`, `*.stories.ts`, `*.action.ts`, `feature/*.ts`, `main.ts`

Other options in `src/app/*/*.ts`, `src/app/*/*/*.ts`, `src/app/*/*/*/*.ts`, `src/app/feature/*.ts`, `src/app/feature/*/*.ts`, `src/app/feature/*/*/*.ts`

See [`shared/rule-internals/src/common/angular-restrictions.const.ts`](https://github.com/F0rty-Tw0/lint-suite/blob/master/shared/rule-internals/src/common/angular-restrictions.const.ts)

**Options**

See [`shared/rule-internals/src/common/angular-restrictions.const.ts`](https://github.com/F0rty-Tw0/lint-suite/blob/master/shared/rule-internals/src/common/angular-restrictions.const.ts)

**Wrong**

`src/app/viewport.service.ts`

```ts
import { Service } from '@angular/core';

@Service()
export class Viewport {
  public isWide(): boolean {
    return window.innerWidth > 1024;
  }
}
```

**Right**

`src/app/viewport.service.ts`

```ts
import { DOCUMENT, Service, inject } from '@angular/core';

@Service()
export class Viewport {
  private readonly document = inject(DOCUMENT);

  public isWide(): boolean {
    const width = this.document.defaultView?.innerWidth ?? 0;

    return width > 1024;
  }
}
```

Only files below `src/` are checked, so the scripts of a browser extension in `extension/` may use these objects. The rule knows `window`, `navigator`, `sessionStorage`, `matchMedia`, `requestAnimationFrame`, `CSS` and the three DOM observers. `localStorage` and timers are allowed. `typeof window` is reported too: ask `isPlatformBrowser()` instead. The `boundaries` preset adds `fetch` in `feature/`, `domain-logic/`, `ui/`, `utils/` and `common/` below `src/`: call it in `data-access/`, and pass the result in.

[Rule documentation](https://eslint.org/docs/latest/rules/no-restricted-globals)

### `no-restricted-imports`

Do not import from the `feature/` barrel or the root barrel of an app. Import the file itself.

**Error**

Off in `*.ts`, `*.spec.ts`, `*.stories.ts`, `*.action.ts`, `feature/*.ts`, `main.ts`, `src/*.routes.ts`

Other options in `src/app/*/*.ts`, `src/app/*/*/*.ts`, `src/app/*/*/*/*.ts`, `src/app/feature/*.ts`, `src/app/feature/*/*.ts`, `src/app/feature/*/*/*.ts`

See [`packages/lint-suite/src/lib/angular-barrels.ts`](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/lint-suite/src/lib/angular-barrels.ts)

**Options**

See [`packages/lint-suite/src/lib/angular-barrels.ts`](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/lint-suite/src/lib/angular-barrels.ts)

**Wrong**

`src/app/app.config.ts`

```ts
import { HOME_TITLE } from './feature';

export const title = HOME_TITLE;
```

`src/app/feature/index.ts`

```ts
export * from './home/home';
```

`src/app/feature/home/home.ts`

```ts
export const HOME_TITLE = 'Corner Shop';
```

**Right**

`src/app/app.config.ts`

```ts
import { HOME_TITLE } from './feature/home/home';

export const title = HOME_TITLE;
```

`src/app/feature/index.ts`

```ts
export * from './home/home';
```

`src/app/feature/home/home.ts`

```ts
export const HOME_TITLE = 'Corner Shop';
```

Such a barrel names every page, so one import from it pulls the lazy pages into the start bundle. This rule does not check other barrels, such as `ui/`, `common/` or the `feature/` folder of a slice. `meaningful-barrel/meaningful-barrel` of the `boundaries` preset does.

[Rule documentation](https://eslint.org/docs/latest/rules/no-restricted-imports)

### `no-restricted-properties`

Read `process.env` once, in a `*.schema.ts` file or in `config/`, and import the checked value.

**Error**

Off in `*.ts`, `*.spec.ts`, `*.stories.ts`, `*.action.ts`, `feature/*.ts`, `main.ts`, `src/*.routes.ts`

**Options**

```json
[
  {
    "object": "process",
    "property": "env",
    "message": "Use the environment only in a *.schema.ts or config/ file, and pass the parsed value in."
  }
]
```

**Wrong**

`src/app/app.config.ts`

```ts
export const apiUrl = process.env['API_URL'];
```

**Right**

`src/app/config/env.ts`

```ts
export const apiUrl = process.env['API_URL'] ?? '/api';
```

`src/app/app.config.ts`

```ts
import { apiUrl } from './config/env';

export const ordersUrl = `${apiUrl}/orders`;
```

The `boundaries` preset says the same for `feature/`, `domain-logic/`, `ui/` and `data-access/` below `src/`. The `fastify` preset adds `process.stdout` and `process.stderr`.

[Rule documentation](https://eslint.org/docs/latest/rules/no-restricted-properties)

### `no-restricted-syntax`

**Error**

Off in `*.spec.ts`, `*.action.ts`

Other options in `src/*.routes.ts`

```json
[
  {
    "selector": "TSEnumDeclaration[declare!=true]",
    "message": "enum is not erasable syntax; use a union of literals or an as-const object."
  },
  {
    "selector": "TSModuleDeclaration[kind=\"namespace\"][declare!=true]",
    "message": "namespace is not erasable syntax; use a module."
  },
  {
    "selector": "UnaryExpression[operator=\"void\"] > CallExpression[callee.name=/^(first|last)ValueFrom$/]:not(:has(CallExpression[callee.name=\"catchError\"]))",
    "message": "void hides a rejection of firstValueFrom() or lastValueFrom(); await it, or handle the error in the pipe or in .catch()."
  },
  {
    "selector": ":matches(TSTypeReference[typeName.name=\"ReturnType\"], TSTypeQuery:not(TSTypeReference[typeName.name=\"ReturnType\"] TSTypeQuery)):not(TSTypeReference[typeName.name=\"Meta\"] *):matches(:not(TSTypeAliasDeclaration *), TSTypeAliasDeclaration TSTypeLiteral *)",
    "message": "An inline typeof or ReturnType hides the type; use its exported type, or name it once: type Timer = ReturnType<typeof setTimeout>."
  },
  {
    "selector": ":matches(ClassDeclaration, ClassExpression):matches([superClass.name=\"ErrorHandler\"], :has(> TSClassImplements[expression.name=\"ErrorHandler\"])) > ClassBody > :matches(MethodDefinition, PropertyDefinition)[key.name=\"handleError\"] > :function > :matches(Identifier.params:first-child[name!=\"this\"], Identifier[name=\"this\"] + Identifier.params) > TSTypeAnnotation > :not(TSUnknownKeyword)",
    "message": "Angular passes any thrown value to handleError; type the parameter as unknown and narrow it."
  },
  {
    "selector": "ClassDeclaration:has(> Decorator[expression.callee.name=/^(Component|Directive)$/]) > ClassBody > PropertyDefinition[static=false]:not(:matches([value.callee.name=/^(input|output|model)$/], [value.callee.object.name=/^(input|model)$/])):not([value.callee.name=\"outputFromObservable\"]):not(:has(> Decorator[expression.callee.name=/^(Input|Output)$/])):not(:has(CallExpression[callee.name=\"inject\"]):not([value.type=/^(ArrowFunction|Function)Expression$/])) ~ PropertyDefinition:matches([value.callee.name=/^(input|output|model)$/], [value.callee.object.name=/^(input|model)$/]):not(:has(ThisExpression))",
    "message": "Declare inputs, outputs and models before the other fields. Only inject() stands above them."
  },
  {
    "selector": "ClassDeclaration:has(> Decorator[expression.callee.name=/^(Component|Directive|Injectable|Pipe|Service|NgModule)$/]) > ClassBody > MethodDefinition[kind=\"constructor\"] ~ PropertyDefinition",
    "message": "Declare fields before the constructor."
  },
  {
    "selector": "CallExpression[callee.name=\"toSignal\"] > CallExpression.arguments:first-child[callee.property.name=\"pipe\"] > CallExpression.arguments[callee.name=\"catchError\"]",
    "message": "This hides the loading and error state in the value. Read it with `rxResource({ stream: () => <the read> })` without `catchError` (Angular 22 or later): it has `isLoading()`, `error()` and `hasValue()`. Check `hasValue()` before `value()`, which throws after an error. If the read depends on a signal, return its value from `params` and use it in `stream`, without `toObservable()`."
  },
  {
    "selector": ":matches(MethodDefinition, PropertyDefinition)[key.type=\"Identifier\"][key.name=/\\$$/][accessibility!=/^(private|protected)$/] > :function > BlockStatement > ExpressionStatement > CallExpression[callee.property.name=\"loading\"]:not(:has(> .arguments:not([value=true])))",
    "message": "This sets loading when the method is called, also when nobody subscribes, and a retry does not set it again. Move the body to a private method, such as `startRequest$()`, and return `defer(() => this.startRequest$())`. Pass the parameters of the method on."
  },
  {
    "selector": "Program:has(ImportDeclaration[source.value=/^@ngxs/]) ObjectExpression > Property[key.name=\"developmentMode\"]:matches([value.type=\"Literal\"], [value.argument.type=\"Literal\"], :has(MemberExpression:matches([object.name=/^env(ironment)?$/], [object.name=\"process\"][property.name=\"env\"], [object.type=\"MetaProperty\"]))):not(:has([name=\"isDevMode\"]))",
    "message": "Take the value from isDevMode()."
  },
  {
    "selector": "CallExpression[callee.name=\"withNgxsReduxDevtoolsPlugin\"] > ObjectExpression > Property[key.name=\"disabled\"]:matches([value.type=\"Literal\"], [value.argument.type=\"Literal\"], :has(MemberExpression:matches([object.name=/^env(ironment)?$/], [object.name=\"process\"][property.name=\"env\"], [object.type=\"MetaProperty\"]))):not(:has([name=\"isDevMode\"]))",
    "message": "Take the value from isDevMode()."
  },
  {
    "selector": ":matches(Program:has(ImportDeclaration[source.value=\"@angular/router\"]):has(ImportSpecifier[imported.name=\"Routes\"], TSArrayType > TSTypeReference[typeName.name=\"Route\"], TSTypeReference[typeName.name=/^(Readonly)?Array$/] TSTypeReference[typeName.name=\"Route\"]), Program:has(ImportDeclaration[source.value=\"@angular/router\"]):has(ImportSpecifier[imported.name=\"Routes\"], TSArrayType > TSTypeReference[typeName.name=\"Route\"], TSTypeReference[typeName.name=/^(Readonly)?Array$/] TSTypeReference[typeName.name=\"Route\"]) > :matches(ExportNamedDeclaration, ExportDefaultDeclaration)) > FunctionDeclaration:not(:has(> TSTypeAnnotation:has(TSTypeReference[typeName.name=\"Routes\"], TSArrayType > TSTypeReference[typeName.name=\"Route\"], TSTypeReference[typeName.name=/^(Readonly)?Array$/] TSTypeReference[typeName.name=\"Route\"]))), :matches(Program:has(ImportDeclaration[source.value=\"@angular/router\"]):has(ImportSpecifier[imported.name=\"Routes\"], TSArrayType > TSTypeReference[typeName.name=\"Route\"], TSTypeReference[typeName.name=/^(Readonly)?Array$/] TSTypeReference[typeName.name=\"Route\"]), Program:has(ImportDeclaration[source.value=\"@angular/router\"]):has(ImportSpecifier[imported.name=\"Routes\"], TSArrayType > TSTypeReference[typeName.name=\"Route\"], TSTypeReference[typeName.name=/^(Readonly)?Array$/] TSTypeReference[typeName.name=\"Route\"]) > :matches(ExportNamedDeclaration, ExportDefaultDeclaration)) > VariableDeclaration > VariableDeclarator > :matches(ArrowFunctionExpression, FunctionExpression):not(:has(> TSTypeAnnotation:has(TSTypeReference[typeName.name=\"Routes\"], TSArrayType > TSTypeReference[typeName.name=\"Route\"], TSTypeReference[typeName.name=/^(Readonly)?Array$/] TSTypeReference[typeName.name=\"Route\"])))",
    "message": "Keep only the table here and move the function to its own file."
  }
]
```

Other options in `src/app/*.ts`, `src/app/*/*.ts`, `src/app/*/*/*.ts`, `src/app/*/*/*/*.ts`, `src/app/feature/*.ts`, `src/app/feature/*/*.ts`, `src/app/feature/*/*/*.ts`

```json
[
  {
    "selector": "TSEnumDeclaration[declare!=true]",
    "message": "enum is not erasable syntax; use a union of literals or an as-const object."
  },
  {
    "selector": "TSModuleDeclaration[kind=\"namespace\"][declare!=true]",
    "message": "namespace is not erasable syntax; use a module."
  },
  {
    "selector": "UnaryExpression[operator=\"void\"] > CallExpression[callee.name=/^(first|last)ValueFrom$/]:not(:has(CallExpression[callee.name=\"catchError\"]))",
    "message": "void hides a rejection of firstValueFrom() or lastValueFrom(); await it, or handle the error in the pipe or in .catch()."
  },
  {
    "selector": ":matches(TSTypeReference[typeName.name=\"ReturnType\"], TSTypeQuery:not(TSTypeReference[typeName.name=\"ReturnType\"] TSTypeQuery)):not(TSTypeReference[typeName.name=\"Meta\"] *):matches(:not(TSTypeAliasDeclaration *), TSTypeAliasDeclaration TSTypeLiteral *)",
    "message": "An inline typeof or ReturnType hides the type; use its exported type, or name it once: type Timer = ReturnType<typeof setTimeout>."
  },
  {
    "selector": ":matches(ClassDeclaration, ClassExpression):matches([superClass.name=\"ErrorHandler\"], :has(> TSClassImplements[expression.name=\"ErrorHandler\"])) > ClassBody > :matches(MethodDefinition, PropertyDefinition)[key.name=\"handleError\"] > :function > :matches(Identifier.params:first-child[name!=\"this\"], Identifier[name=\"this\"] + Identifier.params) > TSTypeAnnotation > :not(TSUnknownKeyword)",
    "message": "Angular passes any thrown value to handleError; type the parameter as unknown and narrow it."
  },
  {
    "selector": "ClassDeclaration:has(> Decorator[expression.callee.name=/^(Component|Directive)$/]) > ClassBody > PropertyDefinition[static=false]:not(:matches([value.callee.name=/^(input|output|model)$/], [value.callee.object.name=/^(input|model)$/])):not([value.callee.name=\"outputFromObservable\"]):not(:has(> Decorator[expression.callee.name=/^(Input|Output)$/])):not(:has(CallExpression[callee.name=\"inject\"]):not([value.type=/^(ArrowFunction|Function)Expression$/])) ~ PropertyDefinition:matches([value.callee.name=/^(input|output|model)$/], [value.callee.object.name=/^(input|model)$/]):not(:has(ThisExpression))",
    "message": "Declare inputs, outputs and models before the other fields. Only inject() stands above them."
  },
  {
    "selector": "ClassDeclaration:has(> Decorator[expression.callee.name=/^(Component|Directive|Injectable|Pipe|Service|NgModule)$/]) > ClassBody > MethodDefinition[kind=\"constructor\"] ~ PropertyDefinition",
    "message": "Declare fields before the constructor."
  },
  {
    "selector": "CallExpression[callee.name=\"toSignal\"] > CallExpression.arguments:first-child[callee.property.name=\"pipe\"] > CallExpression.arguments[callee.name=\"catchError\"]",
    "message": "This hides the loading and error state in the value. Read it with `rxResource({ stream: () => <the read> })` without `catchError` (Angular 22 or later): it has `isLoading()`, `error()` and `hasValue()`. Check `hasValue()` before `value()`, which throws after an error. If the read depends on a signal, return its value from `params` and use it in `stream`, without `toObservable()`."
  },
  {
    "selector": ":matches(MethodDefinition, PropertyDefinition)[key.type=\"Identifier\"][key.name=/\\$$/][accessibility!=/^(private|protected)$/] > :function > BlockStatement > ExpressionStatement > CallExpression[callee.property.name=\"loading\"]:not(:has(> .arguments:not([value=true])))",
    "message": "This sets loading when the method is called, also when nobody subscribes, and a retry does not set it again. Move the body to a private method, such as `startRequest$()`, and return `defer(() => this.startRequest$())`. Pass the parameters of the method on."
  },
  {
    "selector": "Program:has(ImportDeclaration[source.value=/^@ngxs/]) ObjectExpression > Property[key.name=\"developmentMode\"]:matches([value.type=\"Literal\"], [value.argument.type=\"Literal\"], :has(MemberExpression:matches([object.name=/^env(ironment)?$/], [object.name=\"process\"][property.name=\"env\"], [object.type=\"MetaProperty\"]))):not(:has([name=\"isDevMode\"]))",
    "message": "Take the value from isDevMode()."
  },
  {
    "selector": "CallExpression[callee.name=\"withNgxsReduxDevtoolsPlugin\"] > ObjectExpression > Property[key.name=\"disabled\"]:matches([value.type=\"Literal\"], [value.argument.type=\"Literal\"], :has(MemberExpression:matches([object.name=/^env(ironment)?$/], [object.name=\"process\"][property.name=\"env\"], [object.type=\"MetaProperty\"]))):not(:has([name=\"isDevMode\"]))",
    "message": "Take the value from isDevMode()."
  }
]
```

**Options**

```json
[
  {
    "selector": "TSEnumDeclaration[declare!=true]",
    "message": "enum is not erasable syntax; use a union of literals or an as-const object."
  },
  {
    "selector": "TSModuleDeclaration[kind=\"namespace\"][declare!=true]",
    "message": "namespace is not erasable syntax; use a module."
  },
  {
    "selector": "UnaryExpression[operator=\"void\"] > CallExpression[callee.name=/^(first|last)ValueFrom$/]:not(:has(CallExpression[callee.name=\"catchError\"]))",
    "message": "void hides a rejection of firstValueFrom() or lastValueFrom(); await it, or handle the error in the pipe or in .catch()."
  },
  {
    "selector": ":matches(TSTypeReference[typeName.name=\"ReturnType\"], TSTypeQuery:not(TSTypeReference[typeName.name=\"ReturnType\"] TSTypeQuery)):not(TSTypeReference[typeName.name=\"Meta\"] *):matches(:not(TSTypeAliasDeclaration *), TSTypeAliasDeclaration TSTypeLiteral *)",
    "message": "An inline typeof or ReturnType hides the type; use its exported type, or name it once: type Timer = ReturnType<typeof setTimeout>."
  },
  {
    "selector": ":matches(ClassDeclaration, ClassExpression):matches([superClass.name=\"ErrorHandler\"], :has(> TSClassImplements[expression.name=\"ErrorHandler\"])) > ClassBody > :matches(MethodDefinition, PropertyDefinition)[key.name=\"handleError\"] > :function > :matches(Identifier.params:first-child[name!=\"this\"], Identifier[name=\"this\"] + Identifier.params) > TSTypeAnnotation > :not(TSUnknownKeyword)",
    "message": "Angular passes any thrown value to handleError; type the parameter as unknown and narrow it."
  },
  {
    "selector": "ClassDeclaration:has(> Decorator[expression.callee.name=/^(Component|Directive)$/]) > ClassBody > PropertyDefinition[static=false]:not(:matches([value.callee.name=/^(input|output|model)$/], [value.callee.object.name=/^(input|model)$/])):not([value.callee.name=\"outputFromObservable\"]):not(:has(> Decorator[expression.callee.name=/^(Input|Output)$/])):not(:has(CallExpression[callee.name=\"inject\"]):not([value.type=/^(ArrowFunction|Function)Expression$/])) ~ PropertyDefinition:matches([value.callee.name=/^(input|output|model)$/], [value.callee.object.name=/^(input|model)$/]):not(:has(ThisExpression))",
    "message": "Declare inputs, outputs and models before the other fields. Only inject() stands above them."
  },
  {
    "selector": "ClassDeclaration:has(> Decorator[expression.callee.name=/^(Component|Directive|Injectable|Pipe|Service|NgModule)$/]) > ClassBody > MethodDefinition[kind=\"constructor\"] ~ PropertyDefinition",
    "message": "Declare fields before the constructor."
  },
  {
    "selector": "CallExpression[callee.name=\"toSignal\"] > CallExpression.arguments:first-child[callee.property.name=\"pipe\"] > CallExpression.arguments[callee.name=\"catchError\"]",
    "message": "This hides the loading and error state in the value. Read it with `rxResource({ stream: () => <the read> })` without `catchError` (Angular 22 or later): it has `isLoading()`, `error()` and `hasValue()`. Check `hasValue()` before `value()`, which throws after an error. If the read depends on a signal, return its value from `params` and use it in `stream`, without `toObservable()`."
  },
  {
    "selector": ":matches(MethodDefinition, PropertyDefinition)[key.type=\"Identifier\"][key.name=/\\$$/][accessibility!=/^(private|protected)$/] > :function > BlockStatement > ExpressionStatement > CallExpression[callee.property.name=\"loading\"]:not(:has(> .arguments:not([value=true])))",
    "message": "This sets loading when the method is called, also when nobody subscribes, and a retry does not set it again. Move the body to a private method, such as `startRequest$()`, and return `defer(() => this.startRequest$())`. Pass the parameters of the method on."
  }
]
```

[Full entry on the TypeScript page](typescript.md#no-restricted-syntax)

## From angular-eslint `tsRecommended`

### `@angular-eslint/contextual-lifecycle`

Use a lifecycle method only in a class where Angular calls it. A service has only `ngOnDestroy`, so put its start code in the constructor.

**Error**

**Wrong**

```ts
import { Service, type OnInit } from '@angular/core';

@Service()
export class Theme implements OnInit {
  public ngOnInit(): void {
    document.body.classList.add('dark');
  }
}
```

**Right**

```ts
import { Service } from '@angular/core';

@Service()
export class Theme {
  public constructor() {
    document.body.classList.add('dark');
  }
}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/contextual-lifecycle.md)

### `@angular-eslint/no-empty-lifecycle-method`

Delete lifecycle methods that have no code in them.

**Error**

**Wrong**

```ts
import { Component, type OnInit } from '@angular/core';

@Component({ selector: 'app-footer', template: 'Corner Shop' })
export class Footer implements OnInit {
  public ngOnInit(): void {}
}
```

**Right**

```ts
import { Component } from '@angular/core';

@Component({ selector: 'app-footer', template: 'Corner Shop' })
export class Footer {}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/no-empty-lifecycle-method.md)

### `@angular-eslint/no-input-rename`

Do not give an input an `alias`. Use the same name in the class and in templates.

**Error**

**Wrong**

```ts
import { Component, input } from '@angular/core';

@Component({ selector: 'app-price', template: '{{ value() }} EUR' })
export class Price {
  public readonly value = input(0, { alias: 'amount' });
}
```

**Right**

```ts
import { Component, input } from '@angular/core';

@Component({ selector: 'app-price', template: '{{ amount() }} EUR' })
export class Price {
  public readonly amount = input(0);
}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/no-input-rename.md)

### `@angular-eslint/no-inputs-metadata-property`

Declare inputs as fields with `input()` instead of listing them in `inputs` of the decorator.

**Error**

**Wrong**

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-price',
  inputs: ['amount'],
  template: '{{ amount }} EUR'
})
export class Price {
  public amount = 0;
}
```

**Right**

```ts
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-price',
  template: '{{ amount() }} EUR'
})
export class Price {
  public readonly amount = input(0);
}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/no-inputs-metadata-property.md)

### `@angular-eslint/no-output-native`

Do not name an output like a browser event, such as `click` or `change`. The browser event can reach the same listener, which then runs twice.

**Error**

**Wrong**

```ts
import { Component, output } from '@angular/core';

@Component({
  selector: 'app-quantity',
  template: '<input #field (input)="change.emit(field.value)" />'
})
export class Quantity {
  public readonly change = output<string>();
}
```

**Right**

```ts
import { Component, output } from '@angular/core';

@Component({
  selector: 'app-quantity',
  template: '<input #field (input)="quantityChanged.emit(field.value)" />'
})
export class Quantity {
  public readonly quantityChanged = output<string>();
}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/no-output-native.md)

### `@angular-eslint/no-output-on-prefix`

Name an output after what happened, such as `saved`, without `on` in front.

**Error**

**Wrong**

```ts
import { Component, output } from '@angular/core';

@Component({
  selector: 'app-address',
  template: '<button (click)="onSaved.emit()">Save</button>'
})
export class Address {
  public readonly onSaved = output();
}
```

**Right**

```ts
import { Component, output } from '@angular/core';

@Component({
  selector: 'app-address',
  template: '<button (click)="saved.emit()">Save</button>'
})
export class Address {
  public readonly saved = output();
}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/no-output-on-prefix.md)

### `@angular-eslint/no-output-rename`

Do not give an output an `alias`. Use the same name in the class and in templates.

**Error**

**Wrong**

```ts
import { Component, output } from '@angular/core';

@Component({
  selector: 'app-address',
  template: '<button (click)="done.emit()">Save</button>'
})
export class Address {
  public readonly done = output({ alias: 'saved' });
}
```

**Right**

```ts
import { Component, output } from '@angular/core';

@Component({
  selector: 'app-address',
  template: '<button (click)="saved.emit()">Save</button>'
})
export class Address {
  public readonly saved = output();
}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/no-output-rename.md)

### `@angular-eslint/no-outputs-metadata-property`

Declare outputs as fields with `output()` instead of listing them in `outputs` of the decorator.

**Error**

**Wrong**

```ts
import { Component, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-address',
  outputs: ['saved'],
  template: '<button (click)="saved.emit()">Save</button>'
})
export class Address {
  public readonly saved = new EventEmitter<void>();
}
```

**Right**

```ts
import { Component, output } from '@angular/core';

@Component({
  selector: 'app-address',
  template: '<button (click)="saved.emit()">Save</button>'
})
export class Address {
  public readonly saved = output();
}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/no-outputs-metadata-property.md)

### `@angular-eslint/prefer-inject`

Get services with `inject()` in a field instead of through constructor parameters.

**Error**

**Wrong**

```ts
import { Injectable } from '@angular/core';

import { CartStorage } from './cart-storage';

@Injectable({ providedIn: 'root' })
export class Checkout {
  public constructor(private readonly storage: CartStorage) {}

  public finish(): void {
    this.storage.clear();
  }
}
```

**Right**

```ts
import { Service, inject } from '@angular/core';

import { CartStorage } from './cart-storage';

@Service()
export class Checkout {
  private readonly storage = inject(CartStorage);

  public finish(): void {
    this.storage.clear();
  }
}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/prefer-inject.md)

### `@angular-eslint/prefer-on-push-component-change-detection`

Remove `changeDetection` or set it to `OnPush`, and keep data that changes in signals so the template still updates.

**Error**

**Wrong**

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-counter',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '{{ seconds }}'
})
export class Counter {
  protected seconds = 0;

  public constructor() {
    setInterval(() => (this.seconds += 1), 1000);
  }
}
```

**Right**

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-counter',
  template: '{{ seconds() }}'
})
export class Counter {
  protected readonly seconds = signal(0);

  public constructor() {
    setInterval(() => this.seconds.update((value) => value + 1), 1000);
  }
}
```

Since Angular 22, a component without `changeDetection` uses `OnPush`. In older versions, set `ChangeDetectionStrategy.OnPush` yourself.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/prefer-on-push-component-change-detection.md)

### `@angular-eslint/prefer-standalone`

Remove `standalone: false`, and list what the template uses in `imports` of the component instead of in an `NgModule`.

**Error**

**Wrong**

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-cart',
  standalone: false,
  template: '<app-cart-item />'
})
export class Cart {}
```

**Right**

```ts
import { Component } from '@angular/core';

import { CartItem } from './cart-item';

@Component({
  selector: 'app-cart',
  imports: [CartItem],
  template: '<app-cart-item />'
})
export class Cart {}
```

If an `NgModule` declares the component, move it there from `declarations` to `imports`.

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/prefer-standalone.md)

### `@angular-eslint/use-lifecycle-interface`

Add the interface of each lifecycle method to the class, such as `implements OnInit` for `ngOnInit`.

**Warning**

**Wrong**

```ts
import { Directive } from '@angular/core';

@Directive({ selector: '[appLockScroll]' })
export class LockScroll {
  public ngOnInit(): void {
    document.body.style.overflow = 'hidden';
  }
}
```

**Right**

```ts
import { Directive, type OnInit } from '@angular/core';

@Directive({ selector: '[appLockScroll]' })
export class LockScroll implements OnInit {
  public ngOnInit(): void {
    document.body.style.overflow = 'hidden';
  }
}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/use-lifecycle-interface.md)

### `@angular-eslint/use-pipe-transform-interface`

Add `implements PipeTransform` to every pipe, so TypeScript checks its `transform` method.

**Error**

**Wrong**

```ts
import { Pipe } from '@angular/core';

@Pipe({ name: 'initials' })
export class InitialsPipe {
  public transform(name: string): string {
    return name.slice(0, 2).toUpperCase();
  }
}
```

**Right**

```ts
import { Pipe, type PipeTransform } from '@angular/core';

@Pipe({ name: 'initials' })
export class InitialsPipe implements PipeTransform {
  public transform(name: string): string {
    return name.slice(0, 2).toUpperCase();
  }
}
```

[Rule documentation](https://github.com/angular-eslint/angular-eslint/blob/main/packages/eslint-plugin/docs/rules/use-pipe-transform-interface.md)
