import type { RuleTester } from 'eslint';

import { movable, validCase } from './test/utils/inner-function-case.spec.util.ts';
import { rule, ruleTester } from './test/utils/rule-under-test.spec.util.ts';

// Row 1 of the table: `this`, `super`, `new.target`, `arguments` and a private name.
const ownReceiver: RuleTester.ValidTestCase[] = [
  validCase('accepts an arrow with `this`', 'class Cart { total() { const rate = () => this.rate; return rate(); } }'),
  validCase(
    'accepts `this` in an arrow in the arrow',
    'class Cart { total() { const all = () => ids.map((id) => this.price(id)); return all(); } }'
  ),
  validCase('accepts `this` as a type', 'class Cart { copy() { const same = (cart: this) => cart; return same(load()); } }'),
  validCase('accepts `super`', 'class Cart extends Base { total() { const base = () => super.total(); return base(); } }'),
  validCase('accepts `new.target`', 'function Cart() { const isNew = () => new.target !== undefined; return isNew(); }'),
  validCase('accepts `arguments`', 'function total() { const first = () => arguments[0]; return first(); }'),
  validCase(
    'accepts a private name',
    'class Cart { #rate = 1; static of(cart) { const rate = (other) => other.#rate; return rate(cart); } }'
  ),
  validCase(
    'accepts a private name in a `function`',
    'class Cart { #rate; has(cart) { function isCart(other) { return #rate in other; } return isCart(cart); } }'
  ),
  validCase(
    'accepts a private name of the outer class in an inner class',
    'class Cart { #rate; m(cart) { const make = (c) => class { #own = 1; rate = c.#rate + this.#own; }; return make(cart); } }'
  ),
  validCase(
    'accepts `this` in the key of a class',
    'class Cart { m() { const make = () => class { [this.key] = 1; }; return make(); } }'
  ),
  validCase(
    'accepts `this` in the heritage of a class',
    'class Cart { m() { const make = () => class extends this.Base {}; return make(); } }'
  )
];

const ownThis: RuleTester.InvalidTestCase[] = [
  movable(
    'reports a `function` with `this`',
    'function run(cart) { function total() { return this.sum; } return total.call(cart); }',
    'function total'
  ),
  movable(
    'reports a `function` with `arguments`',
    'function run() { function first() { return arguments[0]; } return first(1); }',
    'function first'
  ),
  movable(
    'reports a `function` with `new.target`',
    'function run() { function isNew() { return new.target; } return isNew(); }',
    'function isNew'
  ),
  movable(
    'reports `this` in an arrow in the `function`',
    'function run() { function total() { return ids.map((id) => this.price(id)); } return total(); }',
    'function total'
  ),
  movable(
    'reports `this` in a nested `function`',
    'class Cart { m() { const make = () => function () { return this.sum + arguments[0]; }; return make(); } }',
    'const make'
  ),
  movable(
    'reports `this` in a nested class',
    'class Cart { m() { const make = () => class extends Base { a = 1; b = this.a; c?: this; static { this.d = 1; } e(): this { return super.e(); } }; return make(); } }',
    'const make'
  ),
  movable(
    'reports a private name of a nested class',
    'class Cart { m() { const make = () => class { #a = 1; b() { return this.#a; } }; return make(); } }',
    'const make'
  )
];

ruleTester.run('no-inner-function: this, arguments and private names', rule, { valid: ownReceiver, invalid: ownThis });
