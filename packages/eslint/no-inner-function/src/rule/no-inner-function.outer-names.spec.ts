import type { RuleTester } from 'eslint';

import { validCase, withArguments, withTypes } from './test/utils/inner-function-case.spec.util.ts';
import { rule, ruleTester } from './test/utils/rule-under-test.spec.util.ts';

// Row 3: an argument would be a stale copy.
const changingValue: RuleTester.ValidTestCase[] = [
  validCase(
    'accepts a variable that changes',
    'function count(ids) { let sum = 0; const add = (n) => { sum += n; }; for (const id of ids) add(id); return sum; }'
  ),
  validCase(
    'accepts a variable that changes outside',
    'function count() { let sum = 0; const show = () => sum; sum = 2; return show(); }'
  ),
  validCase(
    'accepts a first write after the declaration',
    'function run() { let data; data = load(); const size = () => data.length; return size(); }'
  ),
  validCase('accepts a parameter that changes', 'function run(rate) { rate ??= 1; const price = (n) => n * rate; return price(2); }'),
  validCase('accepts the counter of a loop', 'function run() { for (let i = 0; i < 3; i++) { const show = () => i; show(); } }'),
  validCase(
    'accepts a changing variable of a block at module level',
    '{ let rate = 1; function run() { const price = (n) => n * rate; return price(2); } rate = 2; }'
  ),
  validCase(
    'accepts a parameter that a `var` declares again',
    'function run(rate) { var rate = 2; const price = (n) => n * rate; return price(2); }'
  )
];

// Row 4: once the other function has moved out, this one is checked again.
const otherFunction: RuleTester.ValidTestCase[] = [
  validCase(
    'accepts two functions that call each other',
    'function run(n) { const isEven = (i) => i === n || isOdd(i - 1); const isOdd = (i) => i !== n && isEven(i - 1); return isEven(n); }'
  ),
  validCase(
    'accepts a call of the enclosing function expression',
    'const walk = function step(node) { const next = (child) => step(child); return next(node.child); };'
  ),
  validCase(
    'accepts a call of an enclosing function in a block',
    '{ function walk(node) { const next = (child) => walk(child); return next(node.child); } }'
  ),
  validCase('accepts a class of the function', 'function run() { class Order {} const make = () => new Order(); return make(); }'),
  validCase(
    'accepts a class expression of the function',
    'function run() { const Order = class Row { m() { const make = () => new Row(); return make(); } }; return Order; }'
  ),
  validCase(
    'accepts a class of the function, from a method of it',
    'function run() { class Order { m() { const make = () => new Order(); return make(); } } return Order; }'
  ),
  validCase(
    'accepts a class of the function as a type',
    'function run() { class Order {} const id = (order: Order) => order; return id(new Order()); }'
  ),
  validCase(
    'accepts an enum of the function',
    'function run() { enum Size { Big } const isBig = (size) => size === Size.Big; return isBig(1); }'
  ),
  validCase(
    'accepts an enum of the function as a type',
    'function run() { enum Size { Big } const same = (size: Size) => size; return same(Size.Big); }'
  )
];

// Row 5: whoever calls it decides the arguments.
const handedOn: RuleTester.ValidTestCase[] = [
  validCase(
    'accepts a callback with an outer value',
    'function run(ids, rate) { const price = (id) => id * rate; return ids.map(price); }'
  ),
  validCase(
    'accepts a function that is called and handed on',
    'function run(ids, rate) { const price = (id) => id * rate; price(1); return ids.map(price); }'
  ),
  validCase('accepts a returned name', 'function run(rate) { const price = (id) => id * rate; return price; }'),
  validCase('accepts `new`', 'function run(rate) { function Price() { return rate; } return new Price(); }'),
  validCase('accepts a tag of a template', 'function run(rate) { const price = (text) => text + rate; return price`a`; }'),
  validCase(
    'accepts a method call on the function',
    'function run(rate) { const price = (id) => id * rate; return price.call(null, 1); }'
  ),
  validCase(
    'accepts a function as an argument of its own call',
    'function run(rate) { const price = (id) => [id, rate]; return price(price); }'
  ),
  validCase(
    'accepts a function that hands itself on by its own name',
    'function run(rate) { const tick = function again() { setTimeout(again, rate); }; tick(); }'
  ),
  validCase('accepts a function that nobody uses', 'function run(rate) { const price = (id) => id * rate; }'),
  validCase(
    'accepts a callback with only an outer type',
    'function run<T>(items: T[]) { const same = (item: T) => item; return items.map(same); }'
  )
];

// Row 6: `max-params` allows 4.
const tooManyParameters: RuleTester.ValidTestCase[] = [
  validCase(
    'accepts 3 parameters with 2 outer values',
    'function run(x, y) { const sum = (a, b, c) => a + b + c + x + y; return sum(1, 2, 3); }'
  ),
  validCase('accepts 5 outer values', 'function run(a, b, c, d, e) { const sum = () => a + b + c + d + e; return sum(); }')
];

const outerValues: RuleTester.InvalidTestCase[] = [
  withArguments(
    'reports a parameter',
    'function run(rate) { const price = (n) => n * rate; return price(1); }',
    'const price',
    "'rate'"
  ),
  withArguments(
    'reports the values in the order of first use, each once',
    'function run(limit, rate) { const price = (n) => { const top = [n].map((i) => i * rate); return Math.min(top[0], limit, rate); }; return price(1); }',
    'const price',
    "'rate', 'limit'"
  ),
  withArguments(
    'reports a value in a type before a value after it',
    'function run(limit, rate) { const price = () => { const top: typeof rate = limit; return top * rate; }; return price(); }',
    'const price',
    "'rate', 'limit'"
  ),
  withArguments(
    'reports a declaration',
    'function run(rate) { function price(n) { return n * rate; } return price(1); }',
    'function price',
    "'rate'"
  ),
  withArguments(
    'reports a value of an outer block',
    'function run() { if (ready) { const rate = load(); const price = (n) => n * rate; price(1); } }',
    'const price',
    "'rate'"
  ),
  withArguments(
    'reports a block variable at module level',
    '{ const rate = load(); function run() { const price = (n) => n * rate; return price(1); } }',
    'const price',
    "'rate'"
  ),
  withArguments(
    'reports a function of a block at module level',
    '{ const half = (n) => n / 2; function run() { const quarter = (n) => half(half(n)); return quarter(8); } }',
    'const quarter',
    "'half'"
  ),
  withArguments(
    'reports a parameter that holds a function',
    'function run(format) { const show = (n) => format(n); return show(1); }',
    'const show',
    "'format'"
  ),
  withArguments(
    'reports the variable of a `for...of`',
    'function run(rates) { for (const rate of rates) { const price = (n) => n * rate; price(1); } }',
    'const price',
    "'rate'"
  ),
  withArguments(
    'reports a parameter with a default value',
    'function run(rate = 1, { tax = 2 } = {}) { const price = (n) => n * rate * tax; return price(1); }',
    'const price',
    "'rate', 'tax'"
  ),
  withArguments(
    'reports an enum of a block at module level',
    '{ enum Size { Big } function run() { const isBig = (size) => size === Size.Big; return isBig(1); } }',
    'const isBig',
    "'Size'"
  ),
  withArguments(
    'reports the own name of a class expression',
    'const Cart = class Row { m() { const make = () => new Row(); return make(); } };',
    'const make',
    "'Row'"
  ),
  withArguments(
    'reports a default value that is an outer value',
    'function run(rate) { const price = (n = rate) => n; return price(); }',
    'const price',
    "'rate'"
  ),
  withArguments(
    'reports a direct call in a callback',
    'function run(users, rate) { const isCheap = (user) => user.price < rate; return users.filter((user) => isCheap(user)); }',
    'const isCheap',
    "'rate'"
  ),
  withArguments(
    'reports an optional call',
    'function run(rate) { const price = (n) => n * rate; return price?.(1); }',
    'const price',
    "'rate'"
  ),
  withArguments(
    'reports recursion with an outer value',
    'function run(rate) { const pow = (n) => n === 0 ? 1 : rate * pow(n - 1); return pow(2); }',
    'const pow',
    "'rate'"
  ),
  withArguments(
    'reports 4 parameters in total',
    'function run(x, y) { const sum = (a, b) => a + b + x + y; return sum(1, 2); }',
    'const sum',
    "'x', 'y'"
  ),
  withArguments(
    'does not count a `this` parameter',
    'function run(x) { function sum(this: void, a, b, c) { return a + b + c + x; } return sum(1, 2, 3); }',
    'function sum',
    "'x'"
  ),
  withArguments(
    'names only the values when it also uses a type',
    'function run<T>(rest: T[]) { const add = (item: T) => [item, ...rest]; return add(load()); }',
    'const add',
    "'rest'"
  )
];

const outerTypes: RuleTester.InvalidTestCase[] = [
  withTypes(
    'reports a type parameter of the function',
    'function run<T>(item: T) { const same = (other: T): T => other; return same(item); }',
    'const same'
  ),
  withTypes(
    'reports a type parameter of the class',
    'class Box<T> { m(item: T) { const same = (other: T): T => other; return same(item); } }',
    'const same'
  ),
  withTypes(
    'reports a local type',
    'function run() { type Row = { id: string }; const idOf = (row: Row) => row.id; return idOf(load()); }',
    'const idOf'
  ),
  withTypes(
    'reports a local interface',
    'function run() { interface Row { id: string } const idOf = (row: Row) => row.id; return idOf(load()); }',
    'const idOf'
  )
];

const valid = [...changingValue, ...otherFunction, ...handedOn, ...tooManyParameters];
const invalid = [...outerValues, ...outerTypes];

ruleTester.run('no-inner-function: outer names', rule, { valid, invalid });
