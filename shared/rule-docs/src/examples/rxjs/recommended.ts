import type { RuleExample } from '../../common/rule-docs.type.ts';

export const RXJS_RECOMMENDED_EXAMPLES: RuleExample[] = [
  {
    rule: '@smarttools/rxjs/no-create',
    summary:
      'Use `new Observable()` instead of `Observable.create()`, which is deprecated and has no types.',
    wrong: `import { Observable, type Subscriber } from 'rxjs';

export const online$ = Observable.create((subscriber: Subscriber<boolean>) => {
  subscriber.next(navigator.onLine);
  subscriber.complete();
});
`,
    right: `import { Observable } from 'rxjs';

export const online$ = new Observable<boolean>((subscriber) => {
  subscriber.next(navigator.onLine);
  subscriber.complete();
});
`
  },
  {
    rule: '@smarttools/rxjs/no-ignored-notifier',
    summary:
      'In `retryWhen` and `repeatWhen`, build the stream you return from the parameter of your function. Another stream knows nothing about later errors or completions. In `retryWhen` with `timer(1000)`, there is one new try, and the result ends as soon as that try starts, often without a value or an error.',
    wrong: `import { type Observable, retryWhen, timer } from 'rxjs';

declare const orders$: Observable<string[]>;

export const stableOrders$ = orders$.pipe(retryWhen(() => timer(1000)));
`,
    right: `import { delay, type Observable, retryWhen } from 'rxjs';

declare const orders$: Observable<string[]>;

export const stableOrders$ = orders$.pipe(
  retryWhen((errors$) => errors$.pipe(delay(1000)))
);
`,
    note: '`retryWhen` and `repeatWhen` are deprecated. `retry({ delay: 1000 })` does the same as Right.'
  },
  {
    rule: '@smarttools/rxjs/no-ignored-replay-buffer',
    summary:
      'Say how many values `ReplaySubject`, `publishReplay` or `shareReplay` keeps. Without a number they keep every value in memory.',
    wrong: `import { ReplaySubject } from 'rxjs';

export const messages$ = new ReplaySubject<string>();
`,
    right: `import { ReplaySubject } from 'rxjs';

export const messages$ = new ReplaySubject<string>(1);
`
  },
  {
    rule: '@smarttools/rxjs/no-ignored-takewhile-value',
    summary:
      'Use the value that `takeWhile` passes to your function, so the stream ends because of its own values.',
    wrong: `import { interval, takeWhile } from 'rxjs';

const end = Date.now() + 10_000;

export const countdown$ = interval(1000).pipe(
  takeWhile(() => Date.now() < end)
);
`,
    right: `import { interval, takeWhile } from 'rxjs';

export const countdown$ = interval(1000).pipe(
  takeWhile((seconds) => seconds < 10)
);
`,
    note: 'To end a stream because of something else, such as a click, use `takeUntil`.'
  },
  {
    rule: '@smarttools/rxjs/no-implicit-any-catch',
    summary:
      'Give the error parameter in `catchError`, `tap` and `subscribe` the type `unknown`, so TypeScript makes you check the error before you use it.',
    wrong: `import { catchError, type Observable, of } from 'rxjs';

declare const title$: Observable<string>;

export const safeTitle$ = title$.pipe(catchError((error) => of(error.message)));
`,
    right: `import { catchError, type Observable, of } from 'rxjs';

declare const title$: Observable<string>;

export const safeTitle$ = title$.pipe(
  catchError((error: unknown) =>
    of(error instanceof Error ? error.message : 'Unknown error')
  )
);
`
  },
  {
    rule: '@smarttools/rxjs/no-index',
    summary: 'Import from `rxjs`, not from its `index` file.',
    wrong: `import { interval } from 'rxjs/index';

export const seconds$ = interval(1000);
`,
    right: `import { interval } from 'rxjs';

export const seconds$ = interval(1000);
`
  },
  {
    rule: '@smarttools/rxjs/no-internal',
    summary:
      'Import from `rxjs`, not from `rxjs/internal`. Any release may move or remove internal files.',
    wrong: `import { interval } from 'rxjs/internal/observable/interval';

export const seconds$ = interval(1000);
`,
    right: `import { interval } from 'rxjs';

export const seconds$ = interval(1000);
`
  },
  {
    rule: '@smarttools/rxjs/no-nested-subscribe',
    summary:
      'Do not call `subscribe` inside another `subscribe`. Join the two streams with an operator such as `switchMap` and subscribe once.',
    wrong: `import type { Observable } from 'rxjs';

declare const userId$: Observable<string>;
declare const orders$: (userId: string) => Observable<string[]>;

export const subscription = userId$.subscribe((userId) => {
  orders$(userId).subscribe((orders) => console.log(orders));
});
`,
    right: `import { type Observable, switchMap, tap } from 'rxjs';

declare const userId$: Observable<string>;
declare const orders$: (userId: string) => Observable<string[]>;

export const subscription = userId$
  .pipe(
    switchMap((userId) => orders$(userId)),
    tap((orders) => console.log(orders))
  )
  .subscribe();
`
  },
  {
    rule: '@smarttools/rxjs/no-redundant-notify',
    summary:
      'Delete calls to `next`, `error` or `complete` that come after `error` or `complete`. The stream has already ended, so they do nothing.',
    wrong: `import { Observable } from 'rxjs';

export const order$ = new Observable<string>((subscriber) => {
  subscriber.error(new Error('Order not found'));
  subscriber.complete();
});
`,
    right: `import { Observable } from 'rxjs';

export const order$ = new Observable<string>((subscriber) => {
  subscriber.error(new Error('Order not found'));
});
`
  },
  {
    rule: '@smarttools/rxjs/no-sharereplay',
    summary:
      'Pass an object with `bufferSize` and `refCount` to `shareReplay`. With only a number, the source keeps running after the last subscriber leaves.',
    wrong: `import { interval, shareReplay } from 'rxjs';

export const seconds$ = interval(1000).pipe(shareReplay(1));
`,
    right: `import { interval, shareReplay } from 'rxjs';

export const seconds$ = interval(1000).pipe(
  shareReplay({ bufferSize: 1, refCount: true })
);
`
  },
  {
    rule: '@smarttools/rxjs/no-subject-unsubscribe',
    summary:
      'Call `complete()` to end a subject, not `unsubscribe()`. After `unsubscribe()`, the next call to `next()` throws an error.',
    wrong: `import { Subject } from 'rxjs';

export class Cart {
  private readonly destroyed$ = new Subject<void>();

  public destroy(): void {
    this.destroyed$.next();
    this.destroyed$.unsubscribe();
  }
}
`,
    right: `import { Subject } from 'rxjs';

export class Cart {
  private readonly destroyed$ = new Subject<void>();

  public destroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }
}
`
  },
  {
    rule: '@smarttools/rxjs/no-unbound-methods',
    summary:
      'Wrap a method in an arrow function when you pass it to an operator or to `subscribe`. Passed directly, it loses its `this`.',
    wrong: `import { map, of } from 'rxjs';

export class Prices {
  private readonly currency = 'EUR';

  public readonly labels$ = of(5, 10).pipe(map(this.label));

  private label(price: number): string {
    return \`\${price} \${this.currency}\`;
  }
}
`,
    right: `import { map, of } from 'rxjs';

export class Prices {
  private readonly currency = 'EUR';

  public readonly labels$ = of(5, 10).pipe(map((price) => this.label(price)));

  private label(price: number): string {
    return \`\${price} \${this.currency}\`;
  }
}
`
  },
  {
    rule: '@smarttools/rxjs/no-unsafe-subject-next',
    summary:
      'Pass a value to `next()`, unless the type of the subject is `void`. Without one, subscribers get `undefined`.',
    wrong: `import { Subject } from 'rxjs';

const quantity$ = new Subject<number>();

export const reset = (): void => {
  quantity$.next();
};
`,
    right: `import { Subject } from 'rxjs';

const quantity$ = new Subject<number>();

export const reset = (): void => {
  quantity$.next(0);
};
`
  },
  {
    rule: '@smarttools/rxjs/no-unsafe-takeuntil',
    summary:
      'Put `takeUntil` last in `pipe`. Streams that a later operator such as `switchMap` starts keep running after the stop.',
    wrong: `import { interval, type Observable, switchMap, takeUntil } from 'rxjs';

declare const stop$: Observable<void>;
declare const loadPrices$: () => Observable<number[]>;

export const prices$ = interval(1000).pipe(
  takeUntil(stop$),
  switchMap(() => loadPrices$())
);
`,
    right: `import { interval, type Observable, switchMap, takeUntil } from 'rxjs';

declare const stop$: Observable<void>;
declare const loadPrices$: () => Observable<number[]>;

export const prices$ = interval(1000).pipe(
  switchMap(() => loadPrices$()),
  takeUntil(stop$)
);
`,
    note: 'A few operators may come after `takeUntil`, such as `finalize`, `toArray` and `shareReplay`.'
  }
];
