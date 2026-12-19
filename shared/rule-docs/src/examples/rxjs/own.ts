import type { RuleExample } from '../../common/rule-docs.type.ts';

export const RXJS_OWN_EXAMPLES: RuleExample[] = [
  {
    rule: '@smarttools/rxjs/prefer-observer',
    summary:
      'Pass one object with `next`, `error` and `complete` to `tap` and `subscribe` instead of separate functions.',
    wrong: `import { of, tap } from 'rxjs';

export const prices$ = of(5, 10).pipe(
  tap(
    (price) => console.log(price),
    (error: unknown) => console.error(error)
  )
);
`,
    right: `import { of, tap } from 'rxjs';

export const prices$ = of(5, 10).pipe(
  tap({
    next: (price) => console.log(price),
    error: (error: unknown) => console.error(error)
  })
);
`
  },
  {
    rule: '@smarttools/rxjs/finnish',
    summary:
      'End the name of every observable, and of every function that returns one, with `$`.',
    wrong: `import { interval } from 'rxjs';

export const seconds = interval(1000);
`,
    right: `import { interval } from 'rxjs';

export const seconds$ = interval(1000);
`
  },
  {
    rule: '@smarttools/rxjs/no-ignored-subscription',
    summary:
      'Keep the subscription that `subscribe` returns, so you can stop it later with `unsubscribe()`.',
    wrong: `import { interval } from 'rxjs';

export const startClock = (): void => {
  interval(1000).subscribe();
};
`,
    right: `import { interval, type Subscription } from 'rxjs';

export const startClock = (): Subscription => {
  return interval(1000).subscribe();
};
`
  },
  {
    rule: '@smarttools/rxjs/no-ignored-error',
    summary:
      'Pass an `error` function whenever you pass a function to `subscribe`. Without it, a failed request only shows up as an uncaught error.',
    wrong: `import { of } from 'rxjs';

export const subscription = of(5, 10).subscribe((price) => {
  console.log(price);
});
`,
    right: `import { of } from 'rxjs';

export const subscription = of(5, 10).subscribe({
  next: (price) => console.log(price),
  error: (error: unknown) => console.error(error)
});
`,
    note: '`no-subscribe-handlers` still warns about Right. To satisfy both rules, pass the same object to `tap` and call `subscribe()` without arguments.'
  },
  {
    rule: '@smarttools/rxjs/no-unsafe-switchmap',
    summary:
      'Use `concatMap` or `mergeMap` instead of `switchMap` in an effect that changes data. `switchMap` cancels the running request when the next action arrives.',
    wrong: `import {
  type MonoTypeOperatorFunction,
  type Observable,
  of,
  switchMap
} from 'rxjs';

type DeleteOrder = { readonly type: 'Delete order' };
type Actions = Observable<DeleteOrder>;

declare const actions$: Actions;
declare const ofType: (type: string) => MonoTypeOperatorFunction<DeleteOrder>;

export const deleteOrder$ = actions$.pipe(
  ofType('Delete order'),
  switchMap(() => of({ type: 'Order deleted' }))
);
`,
    right: `import {
  concatMap,
  type MonoTypeOperatorFunction,
  type Observable,
  of
} from 'rxjs';

type DeleteOrder = { readonly type: 'Delete order' };
type Actions = Observable<DeleteOrder>;

declare const actions$: Actions;
declare const ofType: (type: string) => MonoTypeOperatorFunction<DeleteOrder>;

export const deleteOrder$ = actions$.pipe(
  ofType('Delete order'),
  concatMap(() => of({ type: 'Order deleted' }))
);
`,
    note: 'The rule looks for words such as `add`, `create`, `delete`, `remove`, `set` and `update` in the name of the action.'
  },
  {
    rule: '@smarttools/rxjs/no-unsafe-catch',
    summary:
      'Put `catchError` on the request inside `switchMap`, not on the effect itself. On the effect, the first error ends it and later actions do nothing.',
    wrong: `import { catchError, type Observable, of, switchMap } from 'rxjs';

type Action = { readonly type: string };
type Actions = Observable<Action>;

declare const actions$: Actions;
declare const loadOrders$: () => Actions;

export const orders$ = actions$.pipe(
  switchMap(() => loadOrders$()),
  catchError(() => of({ type: 'Orders failed' }))
);
`,
    right: `import { catchError, type Observable, of, switchMap } from 'rxjs';

type Action = { readonly type: string };
type Actions = Observable<Action>;

declare const actions$: Actions;
declare const loadOrders$: () => Actions;

export const orders$ = actions$.pipe(
  switchMap(() =>
    loadOrders$().pipe(catchError(() => of({ type: 'Orders failed' })))
  )
);
`
  },
  {
    rule: '@smarttools/rxjs/no-unsafe-first',
    summary:
      'Put `first` or `take` on the stream inside `switchMap`, not on the effect itself. On the effect, it ends the effect after the first action.',
    wrong: `import { first, map, type Observable, switchMap } from 'rxjs';

type Action = { readonly type: string };
type Actions = Observable<Action>;

declare const actions$: Actions;
declare const user$: Observable<string>;

export const greeting$ = actions$.pipe(
  switchMap(() => user$),
  first(),
  map((user) => ({ type: \`Greet \${user}\` }))
);
`,
    right: `import { first, map, type Observable, switchMap } from 'rxjs';

type Action = { readonly type: string };
type Actions = Observable<Action>;

declare const actions$: Actions;
declare const user$: Observable<string>;

export const greeting$ = actions$.pipe(
  switchMap(() => user$.pipe(first())),
  map((user) => ({ type: \`Greet \${user}\` }))
);
`
  },
  {
    rule: '@smarttools/rxjs/no-topromise',
    summary:
      'Use `lastValueFrom()` or `firstValueFrom()` instead of `toPromise()`, which RxJS will remove.',
    wrong: `import { of } from 'rxjs';

export const price = of(5, 10).toPromise();
`,
    right: `import { lastValueFrom, of } from 'rxjs';

export const price = lastValueFrom(of(5, 10));
`,
    note: '`lastValueFrom()` waits for the end of the stream, as `toPromise()` does. Use `firstValueFrom()` for a stream that does not end. Both reject when the stream ends without a value, where `toPromise()` gives `undefined`.'
  },
  {
    rule: '@smarttools/rxjs/throw-error',
    summary:
      'Pass an `Error` to `throwError` and `throw`, not text, so the error has a stack trace.',
    wrong: `import { throwError } from 'rxjs';

export const order$ = throwError(() => 'Order not found');
`,
    right: `import { throwError } from 'rxjs';

export const order$ = throwError(() => new Error('Order not found'));
`
  },
  {
    rule: '@smarttools/rxjs/no-exposed-subjects',
    summary:
      'Make every subject `private` and share it with `asObservable()`, so other classes can listen but not send values.',
    wrong: `import { Subject } from 'rxjs';

export class Cart {
  public readonly cleared$ = new Subject<void>();

  public clear(): void {
    this.cleared$.next();
  }
}
`,
    right: `import { Subject } from 'rxjs';

export class Cart {
  private readonly clearedSubject$ = new Subject<void>();

  public readonly cleared$ = this.clearedSubject$.asObservable();

  public clear(): void {
    this.clearedSubject$.next();
  }
}
`
  },
  {
    rule: '@smarttools/rxjs/no-cyclic-action',
    summary:
      'Do not let an effect return the action it listens to, because the effect then starts itself again without end. Return another action, or add `ignoreElements()` to return none.',
    wrong: `import { type MonoTypeOperatorFunction, type Observable, tap } from 'rxjs';

type ClearCart = { readonly type: 'Clear cart' };
type Actions = Observable<ClearCart>;

declare const actions$: Actions;
declare const ofType: (type: string) => MonoTypeOperatorFunction<ClearCart>;

export const clearCart$ = actions$.pipe(
  ofType('Clear cart'),
  tap(() => localStorage.removeItem('cart'))
);
`,
    right: `import {
  ignoreElements,
  type MonoTypeOperatorFunction,
  type Observable,
  tap
} from 'rxjs';

type ClearCart = { readonly type: 'Clear cart' };
type Actions = Observable<ClearCart>;

declare const actions$: Actions;
declare const ofType: (type: string) => MonoTypeOperatorFunction<ClearCart>;

export const clearCart$ = actions$.pipe(
  ofType('Clear cart'),
  tap(() => localStorage.removeItem('cart')),
  ignoreElements()
);
`,
    note: 'The rule does not look at `{ dispatch: false }` of NgRx, so add `ignoreElements()` there too.'
  },
  {
    rule: '@smarttools/rxjs/no-subscribe-handlers',
    summary:
      'Do the work in an operator such as `tap` and call `subscribe()` without arguments.',
    wrong: `import { of } from 'rxjs';

export const subscription = of(5, 10).subscribe({
  next: (price) => console.log(price),
  error: (error: unknown) => console.error(error)
});
`,
    right: `import { of, tap } from 'rxjs';

export const subscription = of(5, 10)
  .pipe(
    tap({
      next: (price) => console.log(price),
      error: (error: unknown) => console.error(error)
    })
  )
  .subscribe();
`
  }
];
