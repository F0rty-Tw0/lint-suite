import { RuleTester } from 'eslint';
import type { Linter } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, test } from 'vitest';

import plugin from '../index.ts';

RuleTester.describe = describe;
RuleTester.it = test;
RuleTester.itOnly = test.only;

const languageOptions: Linter.LanguageOptions = {
  ecmaVersion: 'latest',
  parser: tseslint.parser,
  sourceType: 'module'
};

const ruleTester = new RuleTester({ languageOptions });
const rule = plugin.rules?.['named-callback'];

if (!rule) throw new Error('The plugin has no rule named-callback.');

const DEFAULT_CALLEES = ['computed', 'effect', 'linkedSignal', 'afterNextRender', 'afterRenderEffect', 'Promise', 'Observable'];

type Options = { readonly ignoreCallees: string[] };

const validCase = (name: string, code: string, options: Options[] = []): RuleTester.ValidTestCase => {
  const testCase: RuleTester.ValidTestCase = { name, code, options };

  return testCase;
};

const reportAt = (code: string, callback: string, count: number): RuleTester.TestCaseError => {
  const message = `This callback has ${count} statements. Move it to a named function above the call and pass the name.`;
  const error: RuleTester.TestCaseError = { message, line: 1, column: code.indexOf(callback) + 1 };

  return error;
};

const invalidCase = (name: string, code: string, callback: string, options: Options[] = []): RuleTester.InvalidTestCase => {
  const errors = [reportAt(code, callback, 2)];
  const testCase: RuleTester.InvalidTestCase = { name, code, options, errors };

  return testCase;
};

const TWO_CALLBACKS = 'load((data) => { a(data); b(); }, (error) => { a(error); b(); c(); });';

const twoCallbackErrors = [reportAt(TWO_CALLBACKS, '(data)', 2), reportAt(TWO_CALLBACKS, '(error)', 3)];

const defaultCalleeCase = (callee: string): RuleTester.ValidTestCase =>
  validCase(`accepts the default callee ${callee}`, `${callee}(() => { a(); b(); });`);

const defaultCallees = DEFAULT_CALLEES.map(defaultCalleeCase);

const valid: RuleTester.ValidTestCase[] = [
  validCase('accepts an expression body', 'list.map((n) => n * 2);'),
  validCase('accepts one statement in a block', 'list.forEach((n) => { save(n); });'),
  validCase('accepts an empty block', 'run(() => {});'),
  validCase('accepts one `if` that holds two statements', 'list.forEach((n) => { if (n) { a(n); b(n); } });'),
  validCase('accepts a function passed by name', 'list.map(double);'),
  validCase('accepts a function in an object argument', 'run({ onDone: () => { a(); b(); } });'),
  validCase('accepts `new` without arguments', 'new Worker;'),
  validCase('accepts a member of a default callee name', 'core.effect(() => { a(); b(); });'),
  validCase('accepts an executor of `new Promise`', 'new Promise((resolve) => { a(); resolve(); });'),
  validCase('accepts a callee that `ignoreCallees` names', 'zone.run(() => { a(); b(); });', [{ ignoreCallees: ['run'] }]),
  ...defaultCallees
];

const invalid: RuleTester.InvalidTestCase[] = [
  invalidCase('reports an arrow', 'list.map((item) => { const next = item * 2; return next; });', '(item)'),
  invalidCase('reports a function expression', 'list.map(function (n) { a(n); return n; });', 'function'),
  invalidCase('reports a callback of `new`', 'new Worker(() => { a(); b(); });', '() =>'),
  invalidCase('reports a callback that is not the first argument', 'on("open", () => { a(); b(); });', '() =>'),
  invalidCase('reports only the inner callback', 'run(() => { list.map((n) => { a(n); return n; }); });', '(n)'),
  invalidCase('reports a callee on a member of `this`', 'this.zone.run(() => { a(); b(); });', '() =>'),
  invalidCase('reports a computed member', 'core[effect](() => { a(); b(); });', '() =>'),
  invalidCase('reports a callee without a name', 'effect()(() => { a(); b(); });', '() =>'),
  invalidCase('reports a method of a default callee', 'effect.run(() => { a(); b(); });', '() =>'),
  invalidCase('reports a default callee when the list is empty', 'computed(() => { a(); return b; });', '() =>', [
    { ignoreCallees: [] }
  ]),
  invalidCase('reports a default callee that a given list omits', 'effect(() => { a(); b(); });', '() =>', [
    { ignoreCallees: ['run'] }
  ]),
  { name: 'reports each long callback of one call', code: TWO_CALLBACKS, errors: twoCallbackErrors }
];

ruleTester.run('named-callback/named-callback', rule, { valid, invalid });
