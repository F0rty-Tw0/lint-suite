import { join } from 'node:path';

import { projectRuleTester } from '@lint-suite/rule-test-support/utils/project-rule-tester.spec.util.ts';
import type { RuleTester } from 'eslint';

import { injectedCase, resultCase, validCase } from './test/utils/call-read-case.spec.util.ts';
import { rule } from './test/utils/rule-under-test.spec.util.ts';

const fixture = join(import.meta.dirname, 'test', 'fixtures', 'signals');
const filename = join(fixture, 'src', 'page.ts');
const ruleTester = projectRuleTester(fixture);

/** The case as the text of the fixture file, so that it has the types of the project. */
const typed = <TCase extends RuleTester.ValidTestCase>(testCase: TCase): TCase => {
  const inProject = { ...testCase, filename };

  return inProject;
};

const ANGULAR_LINES = [
  "import { computed, inject, input, linkedSignal, model, resource, signal, untracked, viewChild } from '@angular/core';",
  "import type { ElementRef, InputSignal, Signal, WritableSignal } from '@angular/core';",
  'type User = { id: number; name: string; tags: string[] };',
  'declare const user: Signal<User>;'
];
const ANGULAR = ANGULAR_LINES.join('\n');

const angular = (code: string): string => `${ANGULAR}\n${code}`;

// Row 6: an Angular signal.
const signals: RuleTester.ValidTestCase[] = [
  validCase('accepts `Signal`', angular('user().name;')),
  validCase('accepts `Signal` behind `?.` on the value', angular('declare const maybe: Signal<User | null>; maybe()?.name;')),
  validCase('accepts `Signal` in brackets', angular("user()['name'];")),
  validCase('accepts an index of `Signal`', angular('declare const users: Signal<User[]>; users()[0];')),
  validCase('accepts `WritableSignal`', angular('declare const draft: WritableSignal<User>; draft().name;')),
  validCase('accepts `signal()`', angular("const draft = signal({ name: '' }); draft().name;")),
  validCase('accepts `computed()`', angular('const first = computed(() => user()); first().name;')),
  validCase('accepts `linkedSignal()`', angular('const draft = linkedSignal(() => user()); draft().name;')),
  validCase('accepts `input()`', angular('class Page { user = input.required<User>(); name = () => this.user().name; }')),
  validCase('accepts `InputSignal`', angular('declare const given: InputSignal<User>; given().name;')),
  validCase('accepts `model()`', angular("class Page { text = model(''); size = () => this.text().length; }")),
  validCase(
    'accepts `viewChild()`',
    angular("class Page { box = viewChild<ElementRef>('box'); element = () => this.box()?.nativeElement; }")
  ),
  validCase(
    'accepts a member of a resource',
    angular('const users = resource({ loader: async (): Promise<User> => user() }); users.value()?.name;')
  ),
  validCase(
    'accepts `toSignal()`',
    "import { toSignal } from '@angular/core/rxjs-interop'; const user = toSignal<{ name: string }>(null!); user()?.name;"
  ),
  validCase('accepts a signal behind `?.`', angular('declare const entry: { shown: Signal<User> } | undefined; entry?.shown().name;')),
  validCase(
    'accepts a signal behind `?.` in parentheses',
    angular('declare const entry: { shown: Signal<User> } | undefined; (entry?.shown()!).name;')
  ),
  validCase('accepts a signal that can be null', angular('declare const maybe: Signal<User> | null; maybe?.().name;')),
  validCase('accepts a signal with `!`', angular('declare const maybe: Signal<User> | undefined; maybe!().name;')),
  validCase('accepts a union of signals', angular('declare const both: Signal<User> | WritableSignal<User>; both().name;')),
  validCase(
    'accepts a type parameter that is a signal',
    angular('const nameOf = <TUser extends Signal<User>>(given: TUser) => given().name;')
  ),
  validCase(
    'accepts an own key with the name SIGNAL',
    'declare const SIGNAL: unique symbol; declare const state: (() => { name: string }) & { [SIGNAL]: unknown }; state().name;'
  )
];

// Row 6: a type that says nothing.
const unknownType: RuleTester.ValidTestCase[] = [
  validCase('accepts `any`', 'declare const load: any; load().name;'),
  validCase('accepts a member of `any`', 'declare const store: any; store.user().name;'),
  validCase('accepts a name that is not declared', 'missing().name;'),
  validCase('accepts an import that is not found', "import { load } from './missing.ts'; load().name;")
];

const FORM_FIELD = "import type { FieldTree } from '@angular/forms/signals'; declare const email: FieldTree<string>;";

// Rows 1 and 3 come before the types.
const otherRows: RuleTester.ValidTestCase[] = [
  validCase('accepts a loop test', "declare const read: () => { done: boolean }; while (read().done) console.log('');"),
  validCase('accepts a method call', 'declare const getItems: () => number[]; getItems().map(String);'),
  validCase('accepts a method call on a field of signal forms', `${FORM_FIELD} email().value();`),
  validCase('accepts a method call on a call with an argument', 'declare const find: (id: number) => number[]; find(1).map(String);')
];

// Row 7.
const plainResult: RuleTester.InvalidTestCase[] = [
  resultCase('reports a dot', 'declare const getData: () => { name: string }; getData().name;', 'getData()', 'name'),
  resultCase('reports `?.`', 'declare const getData: () => { name: string } | undefined; getData()?.name;', 'getData()', 'name'),
  resultCase('reports an index', 'declare const getItems: () => number[]; getItems()[0];', 'getItems()', '0'),
  resultCase(
    'reports a method of a class',
    'class Cart { load() { return [1]; } size() { return this.load().length; } }',
    'this.load()',
    'length'
  ),
  resultCase('reports a method of the language', "const size = ' a '.trim().length;", "' a '.trim()", 'length'),
  resultCase('reports a write', "declare const getData: () => { name: string }; getData().name = 'new';", 'getData()', 'name'),
  resultCase('reports a delete', 'declare const getData: () => { name?: string }; delete getData().name;', 'getData()', 'name'),
  resultCase('reports `any` as the result', 'declare const getData: () => any; getData().name;', 'getData()', 'name'),
  resultCase(
    'reports a function that can be undefined',
    'declare const getData: (() => { name: string }) | undefined; getData?.().name;',
    'getData?.()',
    'name'
  ),
  resultCase(
    'reports an own key that only starts with SIGNAL',
    'declare const SIGNALS: unique symbol; declare const state: (() => { name: string }) & { [SIGNALS]: unknown }; state().name;',
    'state()',
    'name'
  ),
  resultCase(
    'reports a text key with the name SIGNAL',
    'declare const state: (() => { name: string }) & { SIGNAL: unknown }; state().name;',
    'state()',
    'name'
  )
];

const FORM_READ = `${FORM_FIELD} email().value;`;
const SIGNAL_OR_FUNCTION = angular('declare const either: Signal<User> | (() => User); either().name;');
const PASSED_ON = angular('declare const find: () => ElementRef | undefined; find()?.nativeElement;');

// Limits that the README names.
const unknownSignals: RuleTester.InvalidTestCase[] = [
  resultCase('reports a union of a signal and a plain function', SIGNAL_OR_FUNCTION, 'either()', 'name'),
  resultCase('reports a signal that is passed on as a plain function', PASSED_ON, 'find()', 'nativeElement'),
  resultCase('reports a property of a field of signal forms', FORM_READ, 'email()', 'value'),
  resultCase('reports `untracked()`', angular('untracked(user).id;'), 'untracked(user)', 'id')
];

const beforeTypes: RuleTester.InvalidTestCase[] = [
  resultCase('reports `any` with an argument', 'declare const find: any; find(1).name;', 'find(1)', 'name'),
  injectedCase(
    'reports a method call on `inject()`',
    angular('class Router { open(): void {} } inject(Router).open();'),
    'inject(Router)',
    'open'
  )
];

const valid = [...signals, ...unknownType, ...otherRows];
const invalid = [...plainResult, ...unknownSignals, ...beforeTypes];

ruleTester.run('call-result-name: types', rule, {
  valid: valid.map(typed),
  invalid: invalid.map(typed)
});
