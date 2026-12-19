import type { RuleExample } from '../../common/rule-docs.type.ts';

export const ANGULAR_RECOMMENDED_EXAMPLES: RuleExample[] = [
  {
    rule: '@angular-eslint/contextual-lifecycle',
    summary:
      'Use a lifecycle method only in a class where Angular calls it. A service has only `ngOnDestroy`, so put its start code in the constructor.',
    wrong: `import { Injectable, type OnInit } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Theme implements OnInit {
  public ngOnInit(): void {
    document.body.classList.add('dark');
  }
}
`,
    right: `import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Theme {
  public constructor() {
    document.body.classList.add('dark');
  }
}
`
  },
  {
    rule: '@angular-eslint/no-empty-lifecycle-method',
    summary: 'Delete lifecycle methods that have no code in them.',
    wrong: `import { Component, type OnInit } from '@angular/core';

@Component({ selector: 'app-footer', template: 'Corner Shop' })
export class Footer implements OnInit {
  public ngOnInit(): void {}
}
`,
    right: `import { Component } from '@angular/core';

@Component({ selector: 'app-footer', template: 'Corner Shop' })
export class Footer {}
`
  },
  {
    rule: '@angular-eslint/no-input-rename',
    summary:
      'Do not give an input an `alias`. Use the same name in the class and in templates.',
    wrong: `import { Component, input } from '@angular/core';

@Component({ selector: 'app-price', template: '{{ value() }} EUR' })
export class Price {
  public readonly value = input(0, { alias: 'amount' });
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
    rule: '@angular-eslint/no-inputs-metadata-property',
    summary:
      'Declare inputs as fields with `input()` instead of listing them in `inputs` of the decorator.',
    wrong: `import { Component } from '@angular/core';

@Component({
  selector: 'app-price',
  inputs: ['amount'],
  template: '{{ amount }} EUR'
})
export class Price {
  public amount = 0;
}
`,
    right: `import { Component, input } from '@angular/core';

@Component({
  selector: 'app-price',
  template: '{{ amount() }} EUR'
})
export class Price {
  public readonly amount = input(0);
}
`
  },
  {
    rule: '@angular-eslint/no-output-native',
    summary:
      'Do not name an output like a browser event, such as `click` or `change`. The browser event can reach the same listener, which then runs twice.',
    wrong: `import { Component, output } from '@angular/core';

@Component({
  selector: 'app-quantity',
  template: '<input #field (input)="change.emit(field.value)" />'
})
export class Quantity {
  public readonly change = output<string>();
}
`,
    right: `import { Component, output } from '@angular/core';

@Component({
  selector: 'app-quantity',
  template: '<input #field (input)="quantityChanged.emit(field.value)" />'
})
export class Quantity {
  public readonly quantityChanged = output<string>();
}
`
  },
  {
    rule: '@angular-eslint/no-output-on-prefix',
    summary:
      'Name an output after what happened, such as `saved`, without `on` in front.',
    wrong: `import { Component, output } from '@angular/core';

@Component({
  selector: 'app-address',
  template: '<button (click)="onSaved.emit()">Save</button>'
})
export class Address {
  public readonly onSaved = output();
}
`,
    right: `import { Component, output } from '@angular/core';

@Component({
  selector: 'app-address',
  template: '<button (click)="saved.emit()">Save</button>'
})
export class Address {
  public readonly saved = output();
}
`
  },
  {
    rule: '@angular-eslint/no-output-rename',
    summary:
      'Do not give an output an `alias`. Use the same name in the class and in templates.',
    wrong: `import { Component, output } from '@angular/core';

@Component({
  selector: 'app-address',
  template: '<button (click)="done.emit()">Save</button>'
})
export class Address {
  public readonly done = output({ alias: 'saved' });
}
`,
    right: `import { Component, output } from '@angular/core';

@Component({
  selector: 'app-address',
  template: '<button (click)="saved.emit()">Save</button>'
})
export class Address {
  public readonly saved = output();
}
`
  },
  {
    rule: '@angular-eslint/no-outputs-metadata-property',
    summary:
      'Declare outputs as fields with `output()` instead of listing them in `outputs` of the decorator.',
    wrong: `import { Component, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-address',
  outputs: ['saved'],
  template: '<button (click)="saved.emit()">Save</button>'
})
export class Address {
  public readonly saved = new EventEmitter<void>();
}
`,
    right: `import { Component, output } from '@angular/core';

@Component({
  selector: 'app-address',
  template: '<button (click)="saved.emit()">Save</button>'
})
export class Address {
  public readonly saved = output();
}
`
  },
  {
    rule: '@angular-eslint/prefer-inject',
    summary:
      'Get services with `inject()` in a field instead of through constructor parameters.',
    wrong: `import { Injectable } from '@angular/core';

import { CartStorage } from './cart-storage';

@Injectable({ providedIn: 'root' })
export class Checkout {
  public constructor(private readonly storage: CartStorage) {}

  public finish(): void {
    this.storage.clear();
  }
}
`,
    right: `import { inject, Injectable } from '@angular/core';

import { CartStorage } from './cart-storage';

@Injectable({ providedIn: 'root' })
export class Checkout {
  private readonly storage = inject(CartStorage);

  public finish(): void {
    this.storage.clear();
  }
}
`
  },
  {
    rule: '@angular-eslint/prefer-on-push-component-change-detection',
    summary:
      'Remove `changeDetection` or set it to `OnPush`, and keep data that changes in signals so the template still updates.',
    wrong: `import { ChangeDetectionStrategy, Component } from '@angular/core';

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
`,
    right: `import { Component, signal } from '@angular/core';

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
`,
    note: 'Since Angular 22, a component without `changeDetection` uses `OnPush`. In older versions, set `ChangeDetectionStrategy.OnPush` yourself.'
  },
  {
    rule: '@angular-eslint/prefer-standalone',
    summary:
      'Remove `standalone: false`, and list what the template uses in `imports` of the component instead of in an `NgModule`.',
    wrong: `import { Component } from '@angular/core';

@Component({
  selector: 'app-cart',
  standalone: false,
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
`,
    note: 'If an `NgModule` declares the component, move it there from `declarations` to `imports`.'
  },
  {
    rule: '@angular-eslint/use-pipe-transform-interface',
    summary:
      'Add `implements PipeTransform` to every pipe, so TypeScript checks its `transform` method.',
    wrong: `import { Pipe } from '@angular/core';

@Pipe({ name: 'initials' })
export class InitialsPipe {
  public transform(name: string): string {
    return name.slice(0, 2).toUpperCase();
  }
}
`,
    right: `import { Pipe, type PipeTransform } from '@angular/core';

@Pipe({ name: 'initials' })
export class InitialsPipe implements PipeTransform {
  public transform(name: string): string {
    return name.slice(0, 2).toUpperCase();
  }
}
`
  },
  {
    rule: '@angular-eslint/use-lifecycle-interface',
    summary:
      'Add the interface of each lifecycle method to the class, such as `implements OnInit` for `ngOnInit`.',
    wrong: `import { Directive } from '@angular/core';

@Directive({ selector: '[appLockScroll]' })
export class LockScroll {
  public ngOnInit(): void {
    document.body.style.overflow = 'hidden';
  }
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
  }
];
