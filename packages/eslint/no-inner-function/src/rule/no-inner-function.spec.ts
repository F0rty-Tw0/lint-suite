import type { RuleTester } from 'eslint';

import { movable, validCase } from './test/utils/inner-function-case.spec.util.ts';
import { rule, ruleTester } from './test/utils/rule-under-test.spec.util.ts';

const notChecked: RuleTester.ValidTestCase[] = [
  validCase('accepts a function at module level', 'const double = (n) => n * 2; function half(n) { return n / 2; }'),
  validCase('accepts a function in a block at module level', 'if (ready) { const double = (n) => n * 2; double(1); }'),
  validCase('accepts a function in a namespace', 'namespace Maths { const double = (n: number) => n * 2; double(1); }'),
  validCase('accepts a function in a static block', 'class Maths { static { const double = (n) => n * 2; double(1); } }'),
  validCase('accepts an inline callback', 'function ids(orders) { return orders.map((order) => order.id); }'),
  validCase('accepts a returned function', 'function adder() { return (a, b) => a + b; }'),
  validCase('accepts a returned function with a name', 'function adder() { return function add(a, b) { return a + b; }; }'),
  validCase(
    'accepts a method of an object',
    'function api() { const calls = { load() { return 1; }, save: () => 2 }; return calls; }'
  ),
  validCase('accepts a method of a class', 'function api() { return class { load() { return 1; } save = () => 2; }; }'),
  validCase(
    'accepts a default value',
    'function run(format = (n) => String(n)) { const { parse = (n) => Number(n) } = {}; return format(parse(1)); }'
  ),
  validCase('accepts a function in a call', 'function run() { const double = memo((n) => n * 2); return double(1); }'),
  validCase('accepts a function in `as`', 'function run() { const double = ((n) => n * 2) as Double; return double(1); }'),
  validCase(
    'accepts a function in `satisfies`',
    'function run() { const double = ((n) => n * 2) satisfies Double; return double(1); }'
  ),
  validCase(
    'accepts a variable that gets its function later',
    'function run() { let double; double = (n) => n * 2; return double(1); }'
  ),
  validCase(
    'accepts a variable whose function is replaced',
    'function run(fast) { let double = (n) => n * 2; if (fast) double = shift; return double(1); }'
  ),
  validCase(
    'accepts a declaration whose name is assigned again',
    'function run() { function double(n) { return n * 2; } double = shift; return double(1); }'
  ),
  validCase(
    'accepts a name that is declared twice',
    'function run() { var double = (n) => n * 2; var double = (n) => n + n; return double(1); }'
  )
];

const freeFunction: RuleTester.InvalidTestCase[] = [
  movable('reports an arrow', 'function run() { const double = (n) => n * 2; return double(1); }', 'const double'),
  movable(
    'reports a function expression',
    'function run() { const double = function (n) { return n * 2; }; return double(1); }',
    'const double'
  ),
  movable('reports a declaration', 'function run() { function double(n) { return n * 2; } return double(1); }', 'function double'),
  movable(
    'reports a variable with a type',
    'function run() { const double: Double = (n) => n * 2; return double(1); }',
    'const double'
  ),
  movable(
    'reports a function in a method',
    'class Cart { total() { const double = (n) => n * 2; return double(1); } }',
    'const double'
  ),
  movable(
    'reports a function in a getter',
    'class Cart { get total() { const double = (n) => n * 2; return double(1); } }',
    'const double'
  ),
  movable(
    'reports a function in a constructor',
    'class Cart { constructor() { const double = (n) => n * 2; double(1); } }',
    'const double'
  ),
  movable('reports a function in a callback', 'run(() => { const double = (n) => n * 2; double(1); });', 'const double'),
  movable(
    'reports a callback that uses nothing from outside',
    "const START = 'a';\nfunction run(parts) {\n  const hasStart = (part) => part.includes(START);\n  return parts.filter(hasStart);\n}",
    'const hasStart'
  ),
  movable('reports a function that nobody uses', 'function run() { const double = (n) => n * 2; }', 'const double'),
  movable('reports recursion', 'function run() { const fact = (n) => n < 2 ? 1 : n * fact(n - 1); return fact(3); }', 'const fact'),
  movable(
    'reports recursion by its own name',
    'function run() { const fact = function self(n) { return n < 2 ? 1 : n * self(n - 1); }; return fact(3); }',
    'const fact'
  ),
  movable(
    'reports a call of a function of the module',
    'const half = (n) => n / 2; function run() { const quarter = (n) => half(half(n)); return quarter(8); }',
    'const quarter'
  ),
  movable(
    'reports a call of an enclosing function of the module',
    'function walk(node) { const next = (child) => walk(child); return next(node.child); }',
    'const next'
  ),
  movable(
    'reports an import',
    "import { rate } from './rate'; function run() { const price = (n) => n * rate; return price(1); }",
    'const price'
  ),
  movable(
    'reports a name of the namespace',
    'namespace Shop { const rate = 2; export function run() { const price = (n: number) => n * rate; return price(1); } }',
    'const price'
  ),
  movable(
    'reports a class of the module, from a method of it',
    'class Cart { copy() { const make = () => new Cart(); return make(); } }',
    'const make'
  ),
  movable('reports `import.meta`', 'function run() { const url = () => import.meta.url; return url(); }', 'const url'),
  movable('reports own type parameters', 'function run() { const same = <T,>(item: T): T => item; return same(1); }', 'const same'),
  movable(
    'reports a key with the name of an outer value',
    'function run(rate) { const read = (order) => order.rate; return read({ rate }); }',
    'const read'
  )
];

const CHAIN = 'function run() { const a = (rate) => { const b = (n) => n * rate; return b(1); }; return a(2); }';
const chainErrors = [
  { message: "'a' uses nothing from the function around it; move it out." },
  { message: "'b' can stand outside this function; move it out and pass 'rate' as arguments." }
];

const PAIR = 'function run() { const half = (n) => n / 2; const quarter = (n) => half(half(n)); return quarter(8); }';
const pairErrors = [{ message: "'half' uses nothing from the function around it; move it out." }];

const OVERLOADS = `function run() {
  function id(n: number): number;
  function id(n: any) { return n; }
  return id(1);
}`;
const overloadErrors = [{ message: "'id' uses nothing from the function around it; move it out.", line: 3, column: 12 }];

const severalFunctions: RuleTester.InvalidTestCase[] = [
  { name: 'checks each function of a chain on its own', code: CHAIN, errors: chainErrors },
  { name: 'keeps silent on a function until the one it uses has moved', code: PAIR, errors: pairErrors },
  { name: 'reports overloads once, at the one with a body', code: OVERLOADS, errors: overloadErrors }
];

const invalid = [...freeFunction, ...severalFunctions];

ruleTester.run('no-inner-function', rule, { valid: notChecked, invalid });
