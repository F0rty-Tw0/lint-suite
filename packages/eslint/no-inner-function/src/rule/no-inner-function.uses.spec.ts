import type { RuleTester } from 'eslint';

import { movable, validCase, withArguments } from './test/utils/inner-function-case.spec.util.ts';
import { rule, ruleTester } from './test/utils/rule-under-test.spec.util.ts';

// The caller cannot pass a value that does not exist yet.
const earlyCall: RuleTester.ValidTestCase[] = [
  validCase(
    'accepts a call before the declaration of an outer value',
    'function run() { const stop = () => { setTimeout(() => clearInterval(id)); }; stop(); const id = setInterval(tick); }'
  ),
  validCase(
    'accepts a call in the declaration of an outer value',
    'function run() { const start = () => setInterval(() => clearInterval(id)); const id = start(); }'
  ),
  validCase(
    'accepts a call in a block before the declaration of an outer value',
    'function run() { const stop = () => { later(() => id); }; if (ready) { stop(); } const { id } = load(); stop(); }'
  ),
  validCase(
    'accepts a declared function that is called before the declaration of an outer value',
    'function run() { stop(); const id = load(); function stop() { later(() => id); } }'
  )
];

// Outside, all calls of the outer function would share the property.
const ownProperty: RuleTester.ValidTestCase[] = [
  validCase(
    'accepts a function with a property',
    'function run(ids) { const handler = (n) => n * 2; handler.calls = 0; return ids.map(handler); }'
  ),
  validCase(
    'accepts a function that reads its own property',
    'function run() { const handler = () => handler.calls; return handler(); }'
  ),
  validCase(
    'accepts a function that uses a property by its own name',
    'function run() { const handler = function self() { self.calls += 1; }; return handler(); }'
  ),
  validCase(
    'accepts a declared function with a computed property',
    'function run(key) { function handler() {} handler[key] = 1; return handler(); }'
  ),
  validCase(
    'accepts a property behind a cast',
    'function run() { const handler = () => 1; (handler as Counted).calls = 0; handler!.calls = 1; return handler(); }'
  )
];

const reported: RuleTester.InvalidTestCase[] = [
  withArguments(
    'reports a call after the declaration of an outer value',
    'function run() { const stop = () => clearInterval(id); const id = setInterval(tick); stop(); }',
    'const stop',
    "'id'"
  ),
  withArguments(
    'reports a call in a callback before the declaration of an outer value',
    'function run() { const stop = () => clearInterval(id); onClose(() => stop()); const id = setInterval(tick); }',
    'const stop',
    "'id'"
  ),
  movable(
    'reports a function that is called through `call`, `apply` and `bind`',
    'function run(cart) { function sum() { return this.sum; } return [sum.call(cart), sum.apply(cart), sum.bind(cart)]; }',
    'function sum'
  ),
  movable(
    'reports a function that is the key of a member',
    'function run(cart) { const key = () => 1; return cart[key]; }',
    'const key'
  )
];

const valid = [...earlyCall, ...ownProperty];

ruleTester.run('no-inner-function: uses of the function', rule, { valid, invalid: reported });
