import type { RuleExample } from '../../common/rule-docs.type.ts';

export const ANGULAR_OWN_EXAMPLES: RuleExample[] = [
  {
    rule: 'lint-suite-angular/no-unused-angular-fields',
    summary:
      'Delete fields and methods of a component or directive that nothing reads, or use them in the class, the template or `host`.',
    wrong: `import { Component, signal } from '@angular/core';

@Component({ selector: 'app-cart', template: '{{ total() }}' })
export class Cart {
  protected readonly total = signal(0);
  protected readonly discount = signal(0);
}
`,
    right: `import { Component, signal } from '@angular/core';

@Component({ selector: 'app-cart', template: '{{ total() }}' })
export class Cart {
  protected readonly total = signal(0);
}
`
  },
  {
    rule: 'local/component-folder',
    summary:
      'Give each component with a template or style file of the same name a folder of its own, with the name of its file. A component that is alone in its layer folder may stay there.',
    wrong: {
      'src/app/orders/ui/order-card.component.ts': `import { Component } from '@angular/core';

@Component({ selector: 'app-order-card', templateUrl: './order-card.component.html' })
export class OrderCardComponent {}
`,
      'src/app/orders/ui/order-card.component.html': `<p>Card</p>
`,
      'src/app/orders/ui/order-list.component.ts': `import { Component } from '@angular/core';

@Component({ selector: 'app-order-list', templateUrl: './order-list.component.html' })
export class OrderListComponent {}
`,
      'src/app/orders/ui/order-list.component.html': `<p>List</p>
`
    },
    right: {
      'src/app/orders/ui/order-card/order-card.component.ts': `import { Component } from '@angular/core';

@Component({ selector: 'app-order-card', templateUrl: './order-card.component.html' })
export class OrderCardComponent {}
`,
      'src/app/orders/ui/order-card/order-card.component.html': `<p>Card</p>
`,
      'src/app/orders/ui/order-list/order-list.component.ts': `import { Component } from '@angular/core';

@Component({ selector: 'app-order-list', templateUrl: './order-list.component.html' })
export class OrderListComponent {}
`,
      'src/app/orders/ui/order-list/order-list.component.html': `<p>List</p>
`
    },
    note: 'Services, directives and components with an inline template may stand beside the folders. So may components that only share a style file. With the option `requireFolder`, a component that is alone needs the folder too.'
  },
  {
    rule: 'local/no-component-tag-query',
    summary:
      'Do not look for another component in the DOM by its tag. Use `viewChild()`, an input or output, or a method on a shared service.',
    wrong: `export const focusLanguages = (page: Document): void => {
  page.querySelector<HTMLSelectElement>('app-language-menu select')?.focus();
};
`,
    right: `export const focusFirstButton = (page: Document): void => {
  page.querySelector<HTMLButtonElement>('.toolbar__button')?.focus();
};
`,
    note: 'When somebody renames the selector of the component, the lookup finds nothing, and no test or type error tells. Tests and page objects are not checked.'
  },
  {
    rule: 'local/no-public-writable-signal',
    summary: 'Keep a writable signal of a service private. Give out `asReadonly()`, and change the value in a method of the service.',
    wrong: `import { Service, signal } from '@angular/core';

@Service()
export class CartService {
  public readonly count = signal(0);
}
`,
    right: `import { Service, signal } from '@angular/core';

@Service()
export class CartService {
  private readonly items = signal(0);

  public readonly count = this.items.asReadonly();

  public add(): void {
    this.items.update((items) => items + 1);
  }
}
`,
    note: 'A public `ResourceRef`, such as the result of `rxResource()`, is writable too. Components and directives are not checked.'
  },
  {
    rule: '@angular-eslint/prefer-signals',
    summary:
      'Use signal functions such as `input()` and `viewChild()` instead of `@Input()` and `@ViewChild()`, and make every signal field `readonly`.',
    wrong: `import { Component, Input } from '@angular/core';

@Component({ selector: 'app-price', template: '{{ amount }} EUR' })
export class Price {
  @Input() public amount = 0;
}
`,
    right: `import { Component, input } from '@angular/core';

@Component({ selector: 'app-price', template: '{{ amount() }} EUR' })
export class Price {
  public readonly amount = input(0);
}
`
  },
  {
    rule: '@angular-eslint/use-injectable-provided-in',
    summary:
      'Do not write `@Injectable()` without `providedIn`, so a service that nothing uses is left out of the build. For a service of the whole app, use `@Service()`.',
    wrong: `import { Injectable } from '@angular/core';

@Injectable()
export class CartStorage {}
`,
    right: `import { Service } from '@angular/core';

@Service()
export class CartStorage {}
`
  },
  {
    rule: '@angular-eslint/prefer-service-decorator',
    summary: "Write `@Service()` instead of `@Injectable({ providedIn: 'root' })`. It means the same and is shorter.",
    wrong: `import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class CartStorage {}
`,
    right: `import { Service } from '@angular/core';

@Service()
export class CartStorage {}
`,
    note: 'ESLint can fix this for you. Change constructor parameters to `inject()` first, because Angular does not allow them with `@Service()` (NG2028). `@Service()` needs Angular 22. Another `providedIn`, such as `platform`, and metadata such as `useClass` are not reported.'
  },
  {
    rule: '@angular-eslint/prefer-signal-model',
    summary: 'Use one `model()` instead of an `input()` and an `output()` with the same name plus `Change`.',
    wrong: `import { Component, input, output } from '@angular/core';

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
`,
    right: `import { Component, model } from '@angular/core';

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
`,
    note: 'Parents keep the same binding: `[(quantity)]="count"`.'
  },
  {
    rule: '@angular-eslint/no-uncalled-signals',
    summary: 'Call a signal to get its value before you test or compare it. The signal itself is a function, so it is always truthy.',
    wrong: `import { signal } from '@angular/core';

const isOpen = signal(false);

export const menuLabel = (): string => (isOpen ? 'Close' : 'Open');
`,
    right: `import { signal } from '@angular/core';

const isOpen = signal(false);

export const menuLabel = (): string => (isOpen() ? 'Close' : 'Open');
`
  },
  {
    rule: '@angular-eslint/prefer-host-metadata-property',
    summary:
      'Write host bindings and listeners in the `host` property of the decorator instead of `@HostBinding()` and `@HostListener()`.',
    wrong: `import { Directive, HostListener } from '@angular/core';

@Directive({ selector: '[appPrint]' })
export class Print {
  @HostListener('click')
  protected print(): void {
    window.print();
  }
}
`,
    right: `import { Directive } from '@angular/core';

@Directive({ selector: '[appPrint]', host: { '(click)': 'print()' } })
export class Print {
  protected print(): void {
    window.print();
  }
}
`
  },
  {
    rule: '@angular-eslint/no-implicit-take-until-destroyed',
    summary:
      'Pass a `DestroyRef` to `takeUntilDestroyed()` outside a constructor or field initializer. Without it, Angular throws an error there.',
    wrong: `import { Component, type OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';

@Component({ selector: 'app-clock', template: '' })
export class Clock implements OnInit {
  public ngOnInit(): void {
    interval(1000).pipe(takeUntilDestroyed()).subscribe();
  }
}
`,
    right: `import { Component, DestroyRef, inject, type OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';

@Component({ selector: 'app-clock', template: '' })
export class Clock implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  public ngOnInit(): void {
    interval(1000).pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
  }
}
`
  },
  {
    rule: '@angular-eslint/no-async-lifecycle-method',
    summary: 'Do not make a lifecycle method `async`, because Angular does not wait for it. Move the async work into its own method.',
    wrong: `import { Component, signal, type OnInit } from '@angular/core';

@Component({ selector: 'app-terms', template: '{{ text() }}' })
export class Terms implements OnInit {
  protected readonly text = signal('Loading');

  public async ngOnInit(): Promise<void> {
    const response = await fetch('/terms.txt');

    this.text.set(await response.text());
  }
}
`,
    right: `import { Component, signal, type OnInit } from '@angular/core';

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
`,
    note: 'Angular renders before the text is there in both versions, so the template needs a value for that time, such as `Loading`.'
  },
  {
    rule: '@angular-eslint/prefer-output-readonly',
    summary: 'Make every output `readonly`, so no code can replace it.',
    wrong: `import { Component, output } from '@angular/core';

@Component({
  selector: 'app-search',
  template: '<button (click)="cleared.emit()">Clear</button>'
})
export class Search {
  public cleared = output();
}
`,
    right: `import { Component, output } from '@angular/core';

@Component({
  selector: 'app-search',
  template: '<button (click)="cleared.emit()">Clear</button>'
})
export class Search {
  public readonly cleared = output();
}
`
  },
  {
    rule: '@angular-eslint/prefer-output-emitter-ref',
    summary: 'Create outputs with the `output()` function instead of `@Output()` and `EventEmitter`.',
    wrong: `import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-search',
  template: '<button (click)="cleared.emit()">Clear</button>'
})
export class Search {
  @Output() public readonly cleared = new EventEmitter<void>();
}
`,
    right: `import { Component, output } from '@angular/core';

@Component({
  selector: 'app-search',
  template: '<button (click)="cleared.emit()">Clear</button>'
})
export class Search {
  public readonly cleared = output();
}
`
  },
  {
    rule: '@angular-eslint/sort-lifecycle-methods',
    summary: 'Write the lifecycle methods of a component in the order Angular calls them, such as `ngOnInit` before `ngOnDestroy`.',
    wrong: `import { Component, type OnDestroy, type OnInit } from '@angular/core';

@Component({ selector: 'app-dialog', template: '<ng-content />' })
export class Dialog implements OnInit, OnDestroy {
  public ngOnDestroy(): void {
    document.body.style.overflow = '';
  }

  public ngOnInit(): void {
    document.body.style.overflow = 'hidden';
  }
}
`,
    right: `import { Component, type OnDestroy, type OnInit } from '@angular/core';

@Component({ selector: 'app-dialog', template: '<ng-content />' })
export class Dialog implements OnInit, OnDestroy {
  public ngOnInit(): void {
    document.body.style.overflow = 'hidden';
  }

  public ngOnDestroy(): void {
    document.body.style.overflow = '';
  }
}
`
  },
  {
    rule: '@angular-eslint/computed-must-return',
    summary: 'Return a value from the function you pass to `computed()`. Without `return`, the signal is always `undefined`.',
    wrong: `import { computed, signal } from '@angular/core';

const prices = signal([5, 10]);

export const itemCount = computed(() => {
  prices().length;
});
`,
    right: `import { computed, signal } from '@angular/core';

const prices = signal([5, 10]);

export const itemCount = computed(() => {
  return prices().length;
});
`
  },
  {
    rule: '@angular-eslint/reactive-context-must-read-signal',
    summary:
      'Read at least one signal inside `computed()`, `linkedSignal()` and `effect()`. Without one, they never run again when the data changes.',
    wrong: `import { computed } from '@angular/core';

let quantity = 1;

export const total = computed(() => quantity * 20);

export const addOne = (): void => {
  quantity += 1;
};
`,
    right: `import { computed, signal } from '@angular/core';

const quantity = signal(1);

export const total = computed(() => quantity() * 20);

export const addOne = (): void => {
  quantity.update((current) => current + 1);
};
`
  },
  {
    rule: '@angular-eslint/no-global-document',
    summary:
      'Use `inject(DOCUMENT)` instead of the global `document` in components, directives, pipes and services. The global does not exist when Angular renders on the server.',
    wrong: `import { Service } from '@angular/core';

@Service()
export class PageTitle {
  public set(title: string): void {
    document.title = title;
  }
}
`,
    right: `import { DOCUMENT, Service, inject } from '@angular/core';

@Service()
export class PageTitle {
  private readonly document = inject(DOCUMENT);

  public set(title: string): void {
    this.document.title = title;
  }
}
`,
    note: 'Code inside `afterNextRender()` or an `isPlatformBrowser()` check is reported too.'
  },
  {
    rule: '@angular-eslint/no-duplicates-in-metadata-arrays',
    summary: 'List each entry only once in arrays such as `imports` and `providers`.',
    wrong: `import { Component } from '@angular/core';

import { CartItem } from './cart-item';

@Component({
  selector: 'app-cart',
  imports: [CartItem, CartItem],
  template: '<app-cart-item />'
})
export class Cart {}
`,
    right: `import { Component } from '@angular/core';

import { CartItem } from './cart-item';

@Component({
  selector: 'app-cart',
  imports: [CartItem],
  template: '<app-cart-item />'
})
export class Cart {}
`
  },
  {
    rule: '@angular-eslint/no-lifecycle-call',
    summary: 'Do not call lifecycle methods such as `ngOnInit()` yourself. Move the shared code into its own method and call that.',
    wrong: `import { Component, signal, type OnInit } from '@angular/core';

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
`,
    right: `import { Component, signal, type OnInit } from '@angular/core';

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
`
  },
  {
    rule: '@angular-eslint/require-lifecycle-on-prototype',
    summary:
      'Write lifecycle hooks as methods, not as fields with an arrow function. Angular looks for them on the class and does not call a field.',
    wrong: `import { Directive } from '@angular/core';

@Directive({ selector: '[appLockScroll]' })
export class LockScroll {
  public ngOnInit = (): void => {
    document.body.style.overflow = 'hidden';
  };
}
`,
    right: `import { Directive, type OnInit } from '@angular/core';

@Directive({ selector: '[appLockScroll]' })
export class LockScroll implements OnInit {
  public ngOnInit(): void {
    document.body.style.overflow = 'hidden';
  }
}
`
  },
  {
    rule: '@angular-eslint/relative-url-prefix',
    summary: 'Start the paths in `templateUrl` and `styleUrl` with `./` or `../`.',
    wrong: {
      'x.ts': `import { Component } from '@angular/core';

@Component({ selector: 'app-cart', templateUrl: 'cart.html' })
export class Cart {}
`,
      'cart.html': `<h2>Cart</h2>
`
    },
    right: {
      'x.ts': `import { Component } from '@angular/core';

@Component({ selector: 'app-cart', templateUrl: './cart.html' })
export class Cart {}
`,
      'cart.html': `<h2>Cart</h2>
`
    }
  },
  {
    rule: '@angular-eslint/use-component-selector',
    summary: 'Give every component a `selector`, also the ones you open only through a route.',
    wrong: `import { Component } from '@angular/core';

@Component({ template: '<h1>Checkout</h1>' })
export class Checkout {}
`,
    right: `import { Component } from '@angular/core';

@Component({ selector: 'app-checkout', template: '<h1>Checkout</h1>' })
export class Checkout {}
`
  },
  {
    rule: '@angular-eslint/inject-at-top',
    summary:
      'Declare `inject()` fields first. Fields get their value from top to bottom, so a field above cannot use the service yet.',
    wrong: `import { Component, inject, input } from '@angular/core';

import { CartStorage } from './cart-storage';

@Component({ selector: 'app-basket', template: '{{ id() }}' })
export class Basket {
  public readonly id = input(0);
  private readonly storage = inject(CartStorage);

  protected clear(): void {
    this.storage.clear();
  }
}
`,
    right: `import { Component, inject, input } from '@angular/core';

import { CartStorage } from './cart-storage';

@Component({ selector: 'app-basket', template: '{{ id() }}' })
export class Basket {
  private readonly storage = inject(CartStorage);
  public readonly id = input(0);

  protected clear(): void {
    this.storage.clear();
  }
}
`,
    note: 'The order of this preset is: `inject()`, then inputs, outputs and models, then the other fields, then the constructor. A field that reads from an injected one, such as `isOnline = this.device.isOnline`, is one of the other fields.'
  },
  {
    rule: '@angular-eslint/no-queries-metadata-property',
    summary: 'Declare a query as a field with `viewChild()` or `contentChild()`, not in `queries` of the decorator.',
    wrong: `import { Component, ViewChild, type ElementRef } from '@angular/core';

@Component({
  selector: 'app-name',
  template: '<input #field />',
  queries: { field: new ViewChild('field') }
})
export class Name {
  public field?: ElementRef<HTMLInputElement>;
}
`,
    right: `import { Component, viewChild, type ElementRef } from '@angular/core';

@Component({ selector: 'app-name', template: '<input #field />' })
export class Name {
  public readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');
}
`
  },
  {
    rule: '@angular-eslint/no-pipe-impure',
    summary: 'Do not set `pure: false`. Such a pipe runs at every change detection, also when its input is the same.',
    wrong: `import { Pipe, type PipeTransform } from '@angular/core';

@Pipe({ name: 'openRooms', pure: false })
export class OpenRoomsPipe implements PipeTransform {
  public transform(rooms: readonly string[]): string[] {
    return rooms.filter(Boolean);
  }
}
`,
    right: `import { Pipe, type PipeTransform } from '@angular/core';

@Pipe({ name: 'openRooms' })
export class OpenRoomsPipe implements PipeTransform {
  public transform(rooms: readonly string[]): string[] {
    return rooms.filter(Boolean);
  }
}
`
  },
  {
    rule: '@angular-eslint/use-component-view-encapsulation',
    summary: 'Do not use `ViewEncapsulation.None`. It makes the styles of the component global.',
    wrong: `import { Component, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'app-card',
  template: '<p>Card</p>',
  styles: 'p { color: red }',
  encapsulation: ViewEncapsulation.None
})
export class Card {}
`,
    right: `import { Component } from '@angular/core';

@Component({
  selector: 'app-card',
  template: '<p>Card</p>',
  styles: 'p { color: red }'
})
export class Card {}
`,
    note: 'Put styles for the whole app in the global stylesheet.'
  },
  {
    rule: '@angular-eslint/consistent-component-styles',
    summary: 'Write one style file as `styleUrl` and one inline style as a string, not as a list.',
    wrong: `import { Component } from '@angular/core';

@Component({
  selector: 'app-card',
  template: '<p>Card</p>',
  styles: ['p { color: red }']
})
export class Card {}
`,
    right: `import { Component } from '@angular/core';

@Component({
  selector: 'app-card',
  template: '<p>Card</p>',
  styles: 'p { color: red }'
})
export class Card {}
`,
    note: 'ESLint can fix this for you. A list with two or more entries is allowed.'
  },
  {
    rule: '@angular-eslint/no-forward-ref',
    summary: 'Do not use `forwardRef()`. It often hides two classes that need each other.',
    wrong: `import { Component, forwardRef, inject, Service } from '@angular/core';

@Component({ selector: 'app-door', template: '{{ key.code }}' })
export class Door {
  protected readonly key = inject(forwardRef(() => Key));
}

@Service()
export class Key {
  public readonly code = 7;
}
`,
    right: `import { Component, inject, Service } from '@angular/core';

@Service()
export class Key {
  public readonly code = 7;
}

@Component({ selector: 'app-door', template: '{{ key.code }}' })
export class Door {
  protected readonly key = inject(Key);
}
`,
    note: 'A form control that provides itself needs no `forwardRef()` either: write `useExisting: TextInput`.'
  },
  {
    rule: '@angular-eslint/component-max-inline-declarations',
    summary: 'Move an inline template or inline styles with more than 3 lines to a file of their own.',
    wrong: `import { Component } from '@angular/core';

@Component({
  selector: 'app-card',
  template: \`
    <h2>Room</h2>
    <p>Two beds</p>
    <p>Sea view</p>
    <p>Free</p>
  \`
})
export class Card {}
`,
    right: {
      'src/app/card.component.ts': `import { Component } from '@angular/core';

@Component({
  selector: 'app-card',
  templateUrl: './card.component.html'
})
export class Card {}
`,
      'src/app/card.component.html': `<h2>Room</h2>
<p>Two beds</p>
<p>Sea view</p>
<p>Free</p>
`
    },
    note: 'Animations may have 15 lines. Tests, stories, stubs and mocks are not checked.'
  },
  {
    rule: '@angular-eslint/no-developer-preview',
    summary: 'Do not use functions and types that Angular marks as developer preview, because any release may change them.',
    wrong: `import {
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
`,
    right: `import {
  type ApplicationConfig,
  provideZonelessChangeDetection
} from '@angular/core';

export const appConfig: ApplicationConfig = {
  providers: [provideZonelessChangeDetection()]
};
`,
    note: 'Which functions are in developer preview depends on your Angular version. Hover over the name in your editor to check.'
  },
  {
    rule: '@angular-eslint/no-experimental',
    summary: 'Do not use functions and types that are marked as experimental, because any release may change or remove them.',
    wrong: `import { Component, debounced, signal } from '@angular/core';

@Component({
  selector: 'app-search',
  template: '<input #box (input)="query.set(box.value)" /> {{ slowQuery() }}'
})
export class Search {
  protected readonly query = signal('');
  protected readonly slowQuery = debounced(this.query, 300).value;
}
`,
    right: `import { Component, signal } from '@angular/core';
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
`,
    note: 'Which functions are experimental depends on your Angular version. Hover over the name in your editor to check.'
  },
  {
    rule: 'no-restricted-globals',
    summary:
      'Do not read `window` and other browser objects from the global scope, because they do not exist during server-side rendering. Keep `inject(DOCUMENT)` in a field or constant, then read them from its `defaultView`.',
    wrong: {
      'src/app/viewport.service.ts': `import { Service } from '@angular/core';

@Service()
export class Viewport {
  public isWide(): boolean {
    return window.innerWidth > 1024;
  }
}
`
    },
    right: {
      'src/app/viewport.service.ts': `import { DOCUMENT, Service, inject } from '@angular/core';

@Service()
export class Viewport {
  private readonly document = inject(DOCUMENT);

  public isWide(): boolean {
    const width = this.document.defaultView?.innerWidth ?? 0;

    return width > 1024;
  }
}
`
    },
    note: 'Only files below `src/` are checked, so the scripts of a browser extension in `extension/` may use these objects. The rule knows `window`, `navigator`, `sessionStorage`, `matchMedia`, `requestAnimationFrame`, `CSS` and the three DOM observers. `localStorage` and timers are allowed. `typeof window` is reported too: ask `isPlatformBrowser()` instead. The `boundaries` preset adds `fetch` in `feature/`, `domain-logic/`, `ui/`, `utils/` and `common/` below `src/`: call it in `data-access/`, and pass the result in.'
  },
  {
    rule: '@typescript-eslint/no-restricted-types',
    summary: 'Put route guards and resolvers in the `feature` folder. They belong to the pages, not to the rules of your domain.',
    wrong: {
      'src/app/domain-logic/cart.guard.ts': `import type { CanActivateFn } from '@angular/router';

export const cartGuard: CanActivateFn = () => true;
`
    },
    right: {
      'src/app/feature/cart.guard.ts': `import type { CanActivateFn } from '@angular/router';

export const cartGuard: CanActivateFn = () => true;
`
    },
    note: 'The rule finds `CanActivateFn`, `CanActivateChildFn`, `CanDeactivateFn`, `CanMatchFn` and `ResolveFn`. It checks `src/app/` and the folders `domain-logic/`, `data-access/`, `ui/`, `utils/` and `common/` below `src/`. A folder that starts with `feature-` counts as `feature/`. A guard in no layer folder of a library, such as `src/lib/cart.guard.ts`, is not reported, because the whole library may lie in `feature/`. A guard without a type inside the routes array is not found. Tests, stories, stubs and mocks are not checked.'
  },
  {
    rule: 'no-restricted-imports',
    summary: 'Do not import from the `feature/` barrel or the root barrel of an app. Import the file itself.',
    wrong: {
      'src/app/app.config.ts': `import { HOME_TITLE } from './feature';

export const title = HOME_TITLE;
`,
      'src/app/feature/index.ts': `export * from './home/home';
`,
      'src/app/feature/home/home.ts': `export const HOME_TITLE = 'Corner Shop';
`
    },
    right: {
      'src/app/app.config.ts': `import { HOME_TITLE } from './feature/home/home';

export const title = HOME_TITLE;
`,
      'src/app/feature/index.ts': `export * from './home/home';
`,
      'src/app/feature/home/home.ts': `export const HOME_TITLE = 'Corner Shop';
`
    },
    note: 'Such a barrel names every page, so one import from it pulls the lazy pages into the start bundle. This rule does not check other barrels, such as `ui/`, `common/` or the `feature/` folder of a slice. `meaningful-barrel/meaningful-barrel` of the `boundaries` preset does.'
  },
  {
    rule: 'no-restricted-properties',
    summary: 'Read `process.env` once, in a `*.schema.ts` file or in `config/`, and import the checked value.',
    wrong: {
      'src/app/app.config.ts': `export const apiUrl = process.env['API_URL'];
`
    },
    right: {
      'src/app/config/env.ts': `export const apiUrl = process.env['API_URL'] ?? '/api';
`,
      'src/app/app.config.ts': `import { apiUrl } from './config/env';

export const ordersUrl = \`\${apiUrl}/orders\`;
`
    },
    note: 'The `boundaries` preset says the same for `feature/`, `domain-logic/`, `ui/` and `data-access/` below `src/`. The `fastify` preset adds `process.stdout` and `process.stderr`.'
  }
];
