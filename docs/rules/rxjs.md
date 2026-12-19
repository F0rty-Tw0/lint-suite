# RxJS

<!-- Generated file. Edit the examples in shared/rule-docs/src/examples, then run: pnpm exec nx run rule-docs:generate -->

This preset checks RxJS code in JavaScript and TypeScript files.

- [Rules added by lint-suite](#rules-added-by-lint-suite)
- [From @smarttools/eslint-plugin-rxjs `recommended`](#from-smarttoolseslint-plugin-rxjs-recommended)

## Rules added by lint-suite

### `@smarttools/rxjs/finnish`

End the name of every observable, and of every function that returns one, with `$`.

**Warning**

**Wrong**

```ts
import { interval } from 'rxjs';

export const seconds = interval(1000);
```

**Right**

```ts
import { interval } from 'rxjs';

export const seconds$ = interval(1000);
```

[Rule documentation](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/main/packages/eslint-plugin-rxjs/docs/rules/finnish.md)

### `@smarttools/rxjs/no-cyclic-action`

Do not let an effect return the action it listens to, because the effect then starts itself again without end. Return another action, or add `ignoreElements()` to return none.

**Error**

**Wrong**

```ts
import { type MonoTypeOperatorFunction, type Observable, tap } from 'rxjs';

type ClearCart = { readonly type: 'Clear cart' };
type Actions = Observable<ClearCart>;

declare const actions$: Actions;
declare const ofType: (type: string) => MonoTypeOperatorFunction<ClearCart>;

export const clearCart$ = actions$.pipe(
  ofType('Clear cart'),
  tap(() => localStorage.removeItem('cart'))
);
```

**Right**

```ts
import {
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
```

The rule does not look at `{ dispatch: false }` of NgRx, so add `ignoreElements()` there too.

[Rule documentation](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/main/packages/eslint-plugin-rxjs/docs/rules/no-cyclic-action.md)

### `@smarttools/rxjs/no-exposed-subjects`

Make every subject `private` and share it with `asObservable()`, so other classes can listen but not send values.

**Error**

**Wrong**

```ts
import { Subject } from 'rxjs';

export class Cart {
  public readonly cleared$ = new Subject<void>();

  public clear(): void {
    this.cleared$.next();
  }
}
```

**Right**

```ts
import { Subject } from 'rxjs';

export class Cart {
  private readonly clearedSubject$ = new Subject<void>();

  public readonly cleared$ = this.clearedSubject$.asObservable();

  public clear(): void {
    this.clearedSubject$.next();
  }
}
```

[Rule documentation](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/main/packages/eslint-plugin-rxjs/docs/rules/no-exposed-subjects.md)

### `@smarttools/rxjs/no-ignored-error`

Pass an `error` function whenever you pass a function to `subscribe`. Without it, a failed request only shows up as an uncaught error.

**Warning**

**Wrong**

```ts
import { of } from 'rxjs';

export const subscription = of(5, 10).subscribe((price) => {
  console.log(price);
});
```

**Right**

```ts
import { of } from 'rxjs';

export const subscription = of(5, 10).subscribe({
  next: (price) => console.log(price),
  error: (error: unknown) => console.error(error)
});
```

`no-subscribe-handlers` still warns about Right. To satisfy both rules, pass the same object to `tap` and call `subscribe()` without arguments.

[Rule documentation](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/main/packages/eslint-plugin-rxjs/docs/rules/no-ignored-error.md)

### `@smarttools/rxjs/no-ignored-subscription`

Keep the subscription that `subscribe` returns, so you can stop it later with `unsubscribe()`.

**Warning**

Off in `*.spec.ts`

**Wrong**

```ts
import { interval } from 'rxjs';

export const startClock = (): void => {
  interval(1000).subscribe();
};
```

**Right**

```ts
import { interval, type Subscription } from 'rxjs';

export const startClock = (): Subscription => {
  return interval(1000).subscribe();
};
```

[Rule documentation](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/main/packages/eslint-plugin-rxjs/docs/rules/no-ignored-subscription.md)

### `@smarttools/rxjs/no-subscribe-handlers`

Do the work in an operator such as `tap` and call `subscribe()` without arguments.

**Warning**

Off in `*.spec.ts`

**Wrong**

```ts
import { of } from 'rxjs';

export const subscription = of(5, 10).subscribe({
  next: (price) => console.log(price),
  error: (error: unknown) => console.error(error)
});
```

**Right**

```ts
import { of, tap } from 'rxjs';

export const subscription = of(5, 10)
  .pipe(
    tap({
      next: (price) => console.log(price),
      error: (error: unknown) => console.error(error)
    })
  )
  .subscribe();
```

[Rule documentation](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/main/packages/eslint-plugin-rxjs/docs/rules/no-subscribe-handlers.md)

### `@smarttools/rxjs/no-topromise`

Use `lastValueFrom()` or `firstValueFrom()` instead of `toPromise()`, which RxJS will remove.

**Error**

**Wrong**

```ts
import { of } from 'rxjs';

export const price = of(5, 10).toPromise();
```

**Right**

```ts
import { lastValueFrom, of } from 'rxjs';

export const price = lastValueFrom(of(5, 10));
```

`lastValueFrom()` waits for the end of the stream, as `toPromise()` does. Use `firstValueFrom()` for a stream that does not end. Both reject when the stream ends without a value, where `toPromise()` gives `undefined`.

[Rule documentation](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/main/packages/eslint-plugin-rxjs/docs/rules/no-topromise.md)

### `@smarttools/rxjs/no-unsafe-catch`

Put `catchError` on the request inside `switchMap`, not on the effect itself. On the effect, the first error ends it and later actions do nothing.

**Error**

**Wrong**

```ts
import { catchError, type Observable, of, switchMap } from 'rxjs';

type Action = { readonly type: string };
type Actions = Observable<Action>;

declare const actions$: Actions;
declare const loadOrders$: () => Actions;

export const orders$ = actions$.pipe(
  switchMap(() => loadOrders$()),
  catchError(() => of({ type: 'Orders failed' }))
);
```

**Right**

```ts
import { catchError, type Observable, of, switchMap } from 'rxjs';

type Action = { readonly type: string };
type Actions = Observable<Action>;

declare const actions$: Actions;
declare const loadOrders$: () => Actions;

export const orders$ = actions$.pipe(
  switchMap(() =>
    loadOrders$().pipe(catchError(() => of({ type: 'Orders failed' })))
  )
);
```

[Rule documentation](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/main/packages/eslint-plugin-rxjs/docs/rules/no-unsafe-catch.md)

### `@smarttools/rxjs/no-unsafe-first`

Put `first` or `take` on the stream inside `switchMap`, not on the effect itself. On the effect, it ends the effect after the first action.

**Error**

**Wrong**

```ts
import { first, map, type Observable, switchMap } from 'rxjs';

type Action = { readonly type: string };
type Actions = Observable<Action>;

declare const actions$: Actions;
declare const user$: Observable<string>;

export const greeting$ = actions$.pipe(
  switchMap(() => user$),
  first(),
  map((user) => ({ type: `Greet ${user}` }))
);
```

**Right**

```ts
import { first, map, type Observable, switchMap } from 'rxjs';

type Action = { readonly type: string };
type Actions = Observable<Action>;

declare const actions$: Actions;
declare const user$: Observable<string>;

export const greeting$ = actions$.pipe(
  switchMap(() => user$.pipe(first())),
  map((user) => ({ type: `Greet ${user}` }))
);
```

[Rule documentation](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/main/packages/eslint-plugin-rxjs/docs/rules/no-unsafe-first.md)

### `@smarttools/rxjs/no-unsafe-switchmap`

Use `concatMap` or `mergeMap` instead of `switchMap` in an effect that changes data. `switchMap` cancels the running request when the next action arrives.

**Error**

**Wrong**

```ts
import {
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
```

**Right**

```ts
import {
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
```

The rule looks for words such as `add`, `create`, `delete`, `remove`, `set` and `update` in the name of the action.

[Rule documentation](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/main/packages/eslint-plugin-rxjs/docs/rules/no-unsafe-switchmap.md)

### `@smarttools/rxjs/prefer-observer`

Pass one object with `next`, `error` and `complete` to `tap` and `subscribe` instead of separate functions.

**Error**

**Wrong**

```ts
import { of, tap } from 'rxjs';

export const prices$ = of(5, 10).pipe(
  tap(
    (price) => console.log(price),
    (error: unknown) => console.error(error)
  )
);
```

**Right**

```ts
import { of, tap } from 'rxjs';

export const prices$ = of(5, 10).pipe(
  tap({
    next: (price) => console.log(price),
    error: (error: unknown) => console.error(error)
  })
);
```

[Rule documentation](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/main/packages/eslint-plugin-rxjs/docs/rules/prefer-observer.md)

### `@smarttools/rxjs/throw-error`

Pass an `Error` to `throwError` and `throw`, not text, so the error has a stack trace.

**Error**

**Wrong**

```ts
import { throwError } from 'rxjs';

export const order$ = throwError(() => 'Order not found');
```

**Right**

```ts
import { throwError } from 'rxjs';

export const order$ = throwError(() => new Error('Order not found'));
```

[Rule documentation](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/main/packages/eslint-plugin-rxjs/docs/rules/throw-error.md)

## From @smarttools/eslint-plugin-rxjs `recommended`

### `@smarttools/rxjs/no-create`

Use `new Observable()` instead of `Observable.create()`, which is deprecated and has no types.

**Error**

**Wrong**

```ts
import { Observable, type Subscriber } from 'rxjs';

export const online$ = Observable.create((subscriber: Subscriber<boolean>) => {
  subscriber.next(navigator.onLine);
  subscriber.complete();
});
```

**Right**

```ts
import { Observable } from 'rxjs';

export const online$ = new Observable<boolean>((subscriber) => {
  subscriber.next(navigator.onLine);
  subscriber.complete();
});
```

[Rule documentation](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/main/packages/eslint-plugin-rxjs/docs/rules/no-create.md)

### `@smarttools/rxjs/no-ignored-notifier`

In `retryWhen` and `repeatWhen`, build the stream you return from the parameter of your function. Another stream knows nothing about later errors or completions. In `retryWhen` with `timer(1000)`, there is one new try, and the result ends as soon as that try starts, often without a value or an error.

**Error**

**Wrong**

```ts
import { type Observable, retryWhen, timer } from 'rxjs';

declare const orders$: Observable<string[]>;

export const stableOrders$ = orders$.pipe(retryWhen(() => timer(1000)));
```

**Right**

```ts
import { delay, type Observable, retryWhen } from 'rxjs';

declare const orders$: Observable<string[]>;

export const stableOrders$ = orders$.pipe(
  retryWhen((errors$) => errors$.pipe(delay(1000)))
);
```

`retryWhen` and `repeatWhen` are deprecated. `retry({ delay: 1000 })` does the same as Right.

[Rule documentation](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/main/packages/eslint-plugin-rxjs/docs/rules/no-ignored-notifier.md)

### `@smarttools/rxjs/no-ignored-replay-buffer`

Say how many values `ReplaySubject`, `publishReplay` or `shareReplay` keeps. Without a number they keep every value in memory.

**Error**

**Wrong**

```ts
import { ReplaySubject } from 'rxjs';

export const messages$ = new ReplaySubject<string>();
```

**Right**

```ts
import { ReplaySubject } from 'rxjs';

export const messages$ = new ReplaySubject<string>(1);
```

[Rule documentation](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/main/packages/eslint-plugin-rxjs/docs/rules/no-ignored-replay-buffer.md)

### `@smarttools/rxjs/no-ignored-takewhile-value`

Use the value that `takeWhile` passes to your function, so the stream ends because of its own values.

**Error**

**Wrong**

```ts
import { interval, takeWhile } from 'rxjs';

const end = Date.now() + 10_000;

export const countdown$ = interval(1000).pipe(
  takeWhile(() => Date.now() < end)
);
```

**Right**

```ts
import { interval, takeWhile } from 'rxjs';

export const countdown$ = interval(1000).pipe(
  takeWhile((seconds) => seconds < 10)
);
```

To end a stream because of something else, such as a click, use `takeUntil`.

[Rule documentation](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/main/packages/eslint-plugin-rxjs/docs/rules/no-ignored-takewhile-value.md)

### `@smarttools/rxjs/no-implicit-any-catch`

Give the error parameter in `catchError`, `tap` and `subscribe` the type `unknown`, so TypeScript makes you check the error before you use it.

**Error**

**Wrong**

```ts
import { catchError, type Observable, of } from 'rxjs';

declare const title$: Observable<string>;

export const safeTitle$ = title$.pipe(catchError((error) => of(error.message)));
```

**Right**

```ts
import { catchError, type Observable, of } from 'rxjs';

declare const title$: Observable<string>;

export const safeTitle$ = title$.pipe(
  catchError((error: unknown) =>
    of(error instanceof Error ? error.message : 'Unknown error')
  )
);
```

[Rule documentation](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/main/packages/eslint-plugin-rxjs/docs/rules/no-implicit-any-catch.md)

### `@smarttools/rxjs/no-index`

Import from `rxjs`, not from its `index` file.

**Error**

**Wrong**

```ts
import { interval } from 'rxjs/index';

export const seconds$ = interval(1000);
```

**Right**

```ts
import { interval } from 'rxjs';

export const seconds$ = interval(1000);
```

[Rule documentation](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/main/packages/eslint-plugin-rxjs/docs/rules/no-index.md)

### `@smarttools/rxjs/no-internal`

Import from `rxjs`, not from `rxjs/internal`. Any release may move or remove internal files.

**Error**

**Wrong**

```ts
import { interval } from 'rxjs/internal/observable/interval';

export const seconds$ = interval(1000);
```

**Right**

```ts
import { interval } from 'rxjs';

export const seconds$ = interval(1000);
```

[Rule documentation](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/main/packages/eslint-plugin-rxjs/docs/rules/no-internal.md)

### `@smarttools/rxjs/no-nested-subscribe`

Do not call `subscribe` inside another `subscribe`. Join the two streams with an operator such as `switchMap` and subscribe once.

**Error**

**Wrong**

```ts
import type { Observable } from 'rxjs';

declare const userId$: Observable<string>;
declare const orders$: (userId: string) => Observable<string[]>;

export const subscription = userId$.subscribe((userId) => {
  orders$(userId).subscribe((orders) => console.log(orders));
});
```

**Right**

```ts
import { type Observable, switchMap, tap } from 'rxjs';

declare const userId$: Observable<string>;
declare const orders$: (userId: string) => Observable<string[]>;

export const subscription = userId$
  .pipe(
    switchMap((userId) => orders$(userId)),
    tap((orders) => console.log(orders))
  )
  .subscribe();
```

[Rule documentation](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/main/packages/eslint-plugin-rxjs/docs/rules/no-nested-subscribe.md)

### `@smarttools/rxjs/no-redundant-notify`

Delete calls to `next`, `error` or `complete` that come after `error` or `complete`. The stream has already ended, so they do nothing.

**Error**

**Wrong**

```ts
import { Observable } from 'rxjs';

export const order$ = new Observable<string>((subscriber) => {
  subscriber.error(new Error('Order not found'));
  subscriber.complete();
});
```

**Right**

```ts
import { Observable } from 'rxjs';

export const order$ = new Observable<string>((subscriber) => {
  subscriber.error(new Error('Order not found'));
});
```

[Rule documentation](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/main/packages/eslint-plugin-rxjs/docs/rules/no-redundant-notify.md)

### `@smarttools/rxjs/no-sharereplay`

Pass an object with `bufferSize` and `refCount` to `shareReplay`. With only a number, the source keeps running after the last subscriber leaves.

**Error**

**Options**

```json
[
  {
    "allowConfig": true
  }
]
```

**Wrong**

```ts
import { interval, shareReplay } from 'rxjs';

export const seconds$ = interval(1000).pipe(shareReplay(1));
```

**Right**

```ts
import { interval, shareReplay } from 'rxjs';

export const seconds$ = interval(1000).pipe(
  shareReplay({ bufferSize: 1, refCount: true })
);
```

[Rule documentation](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/main/packages/eslint-plugin-rxjs/docs/rules/no-sharereplay.md)

### `@smarttools/rxjs/no-subject-unsubscribe`

Call `complete()` to end a subject, not `unsubscribe()`. After `unsubscribe()`, the next call to `next()` throws an error.

**Error**

**Wrong**

```ts
import { Subject } from 'rxjs';

export class Cart {
  private readonly destroyed$ = new Subject<void>();

  public destroy(): void {
    this.destroyed$.next();
    this.destroyed$.unsubscribe();
  }
}
```

**Right**

```ts
import { Subject } from 'rxjs';

export class Cart {
  private readonly destroyed$ = new Subject<void>();

  public destroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }
}
```

[Rule documentation](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/main/packages/eslint-plugin-rxjs/docs/rules/no-subject-unsubscribe.md)

### `@smarttools/rxjs/no-unbound-methods`

Wrap a method in an arrow function when you pass it to an operator or to `subscribe`. Passed directly, it loses its `this`.

**Error**

**Wrong**

```ts
import { map, of } from 'rxjs';

export class Prices {
  private readonly currency = 'EUR';

  public readonly labels$ = of(5, 10).pipe(map(this.label));

  private label(price: number): string {
    return `${price} ${this.currency}`;
  }
}
```

**Right**

```ts
import { map, of } from 'rxjs';

export class Prices {
  private readonly currency = 'EUR';

  public readonly labels$ = of(5, 10).pipe(map((price) => this.label(price)));

  private label(price: number): string {
    return `${price} ${this.currency}`;
  }
}
```

[Rule documentation](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/main/packages/eslint-plugin-rxjs/docs/rules/no-unbound-methods.md)

### `@smarttools/rxjs/no-unsafe-subject-next`

Pass a value to `next()`, unless the type of the subject is `void`. Without one, subscribers get `undefined`.

**Error**

**Wrong**

```ts
import { Subject } from 'rxjs';

const quantity$ = new Subject<number>();

export const reset = (): void => {
  quantity$.next();
};
```

**Right**

```ts
import { Subject } from 'rxjs';

const quantity$ = new Subject<number>();

export const reset = (): void => {
  quantity$.next(0);
};
```

[Rule documentation](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/main/packages/eslint-plugin-rxjs/docs/rules/no-unsafe-subject-next.md)

### `@smarttools/rxjs/no-unsafe-takeuntil`

Put `takeUntil` last in `pipe`. Streams that a later operator such as `switchMap` starts keep running after the stop.

**Error**

**Wrong**

```ts
import { interval, type Observable, switchMap, takeUntil } from 'rxjs';

declare const stop$: Observable<void>;
declare const loadPrices$: () => Observable<number[]>;

export const prices$ = interval(1000).pipe(
  takeUntil(stop$),
  switchMap(() => loadPrices$())
);
```

**Right**

```ts
import { interval, type Observable, switchMap, takeUntil } from 'rxjs';

declare const stop$: Observable<void>;
declare const loadPrices$: () => Observable<number[]>;

export const prices$ = interval(1000).pipe(
  switchMap(() => loadPrices$()),
  takeUntil(stop$)
);
```

A few operators may come after `takeUntil`, such as `finalize`, `toArray` and `shareReplay`.

[Rule documentation](https://github.com/DaveMBush/eslint-plugin-rxjs/blob/main/packages/eslint-plugin-rxjs/docs/rules/no-unsafe-takeuntil.md)
