import type { RuleTester } from 'eslint';

import { movable, validCase, withArguments, withTypes } from './test/utils/inner-function-case.spec.util.ts';
import { rule, ruleTester } from './test/utils/rule-under-test.spec.util.ts';

// The type of the variable moves out together with the function.
const annotationThatStays: RuleTester.ValidTestCase[] = [
  validCase(
    'accepts a callback whose variable has an outer type',
    'function run<T>(items: T[]) { const pick: (v: T) => boolean = (v) => !!v; return items.filter(pick); }'
  ),
  validCase(
    'accepts a variable with a class of the function as its type',
    'function run() { class Order {} const same: (o: Order) => unknown = (o) => o; return same(load()); }'
  ),
  validCase(
    'accepts a variable with `this` in its type',
    'class Cart { copy() { const same: (cart: this) => unknown = (cart) => cart; return same(load()); } }'
  )
];

// An argument gives a value, not the type of a value.
const valueInType: RuleTester.ValidTestCase[] = [
  validCase(
    'accepts an outer value that only a type uses',
    'function run(rate: number) { const same = (n: typeof rate) => n; return same(1); }'
  ),
  validCase(
    'accepts a part of an outer value that only a type uses',
    'function run(cart: Cart) { const same = (n: typeof cart.rate.high) => n; return same(1); }'
  ),
  validCase(
    'accepts an outer value that only the type of the variable uses',
    'function run(rate: number) { const same: (n: typeof rate) => number = (n) => n; return same(1); }'
  ),
  validCase(
    'accepts an outer value that is the key of a type',
    'function run() { const key = Symbol(); const same = (n: { [key]: string }) => n; return same(load()); }'
  ),
  validCase(
    'accepts a local type that needs an outer value',
    'function run() { const cfg = load(); type Cfg = typeof cfg; const same = (c: Cfg) => c; return same(cfg); }'
  ),
  validCase(
    'accepts a local type that needs a value which the function also uses',
    'function run() { const cfg = load(); type Cfg = typeof cfg; const both = (c: Cfg) => [c, cfg]; return both(cfg); }'
  ),
  validCase(
    'accepts a local type that needs an outer value through another type',
    'function run() { const cfg = load(); type Cfg = typeof cfg; interface Row<K> { cfg: Cfg; key: K } const same = (r: Row<string>) => r; return same(load()); }'
  ),
  validCase(
    'accepts a local type that needs a class of the function',
    'function run() { class Order {} type Orders = Order[]; const same = (o: Orders) => o; return same([]); }'
  )
];

const reported: RuleTester.InvalidTestCase[] = [
  withTypes(
    'reports a variable with a type parameter of the function in its type',
    'function run<T>(items: T[]) { const pick: (v: T[]) => T = (v) => v[0]; return pick(items); }',
    'const pick'
  ),
  withTypes(
    'reports a variable with a local type as its type',
    'function run() { type Pick = (v: string) => string; const pick: Pick = (v) => v; return pick(load()); }',
    'const pick'
  ),
  withTypes(
    'reports a local type that needs a type parameter and itself',
    'function run<T>(item: T) { type Row = { item: T; next?: Row }; const same = (row: Row) => row; return same({ item }); }',
    'const same'
  ),
  withArguments(
    'reports an outer value that a type and the code use',
    'function run(rate: number) { const price = (n: typeof rate) => n * rate; return price(1); }',
    'const price',
    "'rate'"
  ),
  movable(
    'reports a variable with its own type parameter in its type',
    'function run<T>(item: T) { const same: <T>(v: T) => T = (v) => v; return same(item); }',
    'const same'
  ),
  movable(
    'reports a variable with a type of the module as its type',
    'type Pick = (v: string) => string; function run() { const pick: Pick = (v) => v; return pick(load()); }',
    'const pick'
  )
];

const valid = [...annotationThatStays, ...valueInType];

ruleTester.run('no-inner-function: types', rule, { valid, invalid: reported });
