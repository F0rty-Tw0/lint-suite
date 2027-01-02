import { writeTempWorkspace } from '@lint-suite/rule-test-support/utils/temp-workspace.spec.util.ts';
import type { RuleTester } from 'eslint';
import { afterAll } from 'vitest';

import { rule, ruleTester } from './test/utils/rule-under-test.spec.util.ts';
import { serviceWith } from './test/utils/service-source.spec.util.ts';

const workspace = writeTempWorkspace({
  'test/shop/pnpm-workspace.yaml': '',
  'test/shop/libs/core/package.json': '{}'
});

afterAll(workspace.dispose);

const CORE_IMPORT = "import { Component, Directive, Injectable, Pipe, Service, signal } from '@angular/core';";
const PUBLIC_SIGNAL = 'public readonly count = signal(0);';
const MESSAGE =
  "'count' lets everyone who injects this service write its state. Make it private, give the outside its `asReadonly()`, and write it through a method of the service.";

const writableError = (name: string): RuleTester.TestCaseError => {
  const data = { name };
  const error: RuleTester.TestCaseError = { messageId: 'publicWritableSignal', data };

  return error;
};

const RIGHT_MEMBERS = [
  'private readonly count = signal(0);',
  'protected readonly count = signal(0);',
  'readonly #count = signal(0);',
  'private readonly count: WritableSignal<number> = signal(0);',
  'public readonly count: Signal<number> = signal(0);',
  'public readonly count = signal(0) as Signal<number>;',
  'public readonly count = signal(0).asReadonly();',
  'private readonly current = signal(0); public readonly count = this.current.asReadonly();',
  'private readonly current = signal(0); public readonly count = computed(() => this.current());',
  'public readonly count = 0;',
  'public count;',
  'private readonly current = signal(0); public get count(): Signal<number> { return this.current; }',
  'private readonly current = signal(0); public get count() { return this.current.asReadonly(); }',
  'private readonly current = signal(0); public get count() { return this.current(); }',
  'private readonly current = signal(0); private get count() { return this.current; }',
  'private readonly current = signal(0); public count(): Signal<number> { return this.current; }',
  'private readonly current = signal(0); public readonly count = (): Signal<number> => this.current;',
  'private readonly current = signal(0); public readonly count: () => Signal<number> = () => this.current;',
  'private readonly current = signal(0); public add(): void { this.current.update((count) => count + 1); }',
  'private readonly current = signal(0); public set count(value: number) { this.current.set(value); }',
  'private readonly current = 0; public get count() { return this.current; }',
  'public count() { const create = () => { return signal(0); }; return create()(); }',
  'public count() { return; }',
  'public constructor(private readonly count: WritableSignal<number>) {}',
  'public constructor(public readonly count: Signal<number>) {}',
  'public constructor(count: WritableSignal<number>) {}',
  'public readonly verses: Resource<string> = resource({ loader });',
  'public readonly verses = resource({ loader }).asReadonly();',
  'private readonly verses = resource({ loader });',
  'private readonly verses: ResourceRef<string> = resource({ loader });',
  "public readonly verses: Resource<string> = httpResource(() => '/verses');",
  'public readonly state = { count: signal(0) };',
  'public readonly counts = [signal(0)];',
  'public count(): Signal<number>; public count(start: number): Signal<number>; public count(start = 0) { return signal(start); }',
  'private readonly first = this.second; private readonly second = this.first; public readonly count = this.first;'
];

/** The name of the member is `count` in each of them. */
const WRONG_MEMBERS = [
  'readonly count = signal(0);',
  'count = signal(0);',
  'public readonly count = signal<number>(0);',
  'public readonly count = linkedSignal(() => 0);',
  'public readonly count = signal(0) as WritableSignal<number>;',
  'public readonly count = <WritableSignal<number>>signal(0);',
  'public readonly count = createCount() as WritableSignal<number>;',
  'public readonly count = signal(0) satisfies Signal<number>;',
  'public readonly count = signal(0)!;',
  'public readonly count: WritableSignal<number> = signal(0);',
  'public readonly count: WritableSignal<number> = createCount();',
  'public readonly count: WritableSignal<number> | undefined;',
  'public readonly count: WritableSignal<number> & Brand;',
  'public abstract readonly count: WritableSignal<number>;',
  'public abstract count(): WritableSignal<number>;',
  'public accessor count = signal(0);',
  'public static readonly count = signal(0);',
  "public readonly 'count' = signal(0);",
  'private readonly current = signal(0); public readonly count = this.current;',
  'private readonly current = signal(0); public get count() { return this.current; }',
  'readonly #current = signal(0); public get count() { return this.#current; }',
  'public get count() { return this.current; } private readonly current: WritableSignal<number>;',
  'private readonly current = signal(0); public get count() { if (this.isOpen) { return this.current; } return null; }',
  'private readonly current = signal(0); get count(): WritableSignal<number> { return this.current; }',
  'private readonly current = signal(0); public count() { return this.current; }',
  'public count(): WritableSignal<number> { return createCount(); }',
  'public count() { return signal(0); }',
  'public readonly count = () => signal(0);',
  'private readonly current = signal(0); public readonly count = () => this.current;',
  'private readonly current = signal(0); public readonly count = function () { return this.current; };',
  'public readonly count = (): WritableSignal<number> => createCount();',
  'public readonly count: () => WritableSignal<number> = createCount;',
  'public constructor(public readonly count: WritableSignal<number>) {}',
  'public constructor(readonly count: WritableSignal<number>) {}',
  'public constructor(public readonly count = signal(0)) {}',
  'public constructor(private readonly current: WritableSignal<number>) {} public get count() { return this.current; }',
  'public readonly count = resource({ loader });',
  'public readonly count = rxResource({ stream });',
  "public readonly count = httpResource(() => '/count');",
  "public readonly count = httpResource.text(() => '/count');",
  'public readonly count: ResourceRef<number> = resource({ loader });',
  'public readonly count: WritableResource<number> = resource({ loader });',
  "public readonly count: HttpResourceRef<number> = httpResource(() => '/count');",
  'private readonly current = resource({ loader }); public get count() { return this.current; }',
  'public count(): WritableSignal<number>; public count(start: number): WritableSignal<number>; public count(start = 0) { return signal(start); }',
  'public load?(): void; public readonly count = signal(0);',
  'public load?(): void; public count() { return signal(0); }',
  'public [load]?(): void; public ["count"]() { return signal(0); }',
  'public count?(): void; public static count() { return signal(0); }',
  'readonly #first = signal(0); private get second() { return this.#first; } public get count() { return this.second; }',
  'public readonly count = this.second; private readonly second = this.first; private readonly first = signal(0);'
];

const rightCase = (members: string): RuleTester.ValidTestCase => {
  const code = serviceWith(members);
  const testCase: RuleTester.ValidTestCase = { name: `accepts ${members}`, code };

  return testCase;
};

const wrongCase = (members: string): RuleTester.InvalidTestCase => {
  const code = serviceWith(members);
  const errors = [writableError('count')];
  const testCase: RuleTester.InvalidTestCase = { name: `reports ${members}`, code, errors };

  return testCase;
};

const TEST_FILES = [
  'src/room.service.spec.ts',
  'src/room.service.test.ts',
  'src/room.service.e2e.ts',
  'src/room.service.e2e-spec.ts',
  'src/room.service.stories.ts',
  'src/room.service.story.ts',
  'src/room.service.stub.ts',
  'src/room.service.mock.ts',
  'src/test/room.service.ts',
  'src/tests/room.service.ts',
  'src/testing/room.service.ts',
  'src/e2e/room.service.ts',
  'src/__tests__/room.service.ts',
  'src/__mocks__/room.service.ts'
];

const testFileCase = (filename: string): RuleTester.ValidTestCase => {
  const code = serviceWith(PUBLIC_SIGNAL);
  const testCase: RuleTester.ValidTestCase = { name: `accepts the service in ${filename}`, filename, code };

  return testCase;
};

const rightCases = RIGHT_MEMBERS.map(rightCase);
const wrongCases = WRONG_MEMBERS.map(wrongCase);
const testFileCases = TEST_FILES.map(testFileCase);
const countError = writableError('count');
const fieldPlace: RuleTester.TestCaseError = { ...countError, line: 9, column: 19, endColumn: 24 };
const parameterPlace: RuleTester.TestCaseError = { ...countError, line: 9, column: 29, endColumn: 34 };
const messageError: RuleTester.TestCaseError = { message: MESSAGE };

const valid: RuleTester.ValidTestCase[] = [
  ...rightCases,
  ...testFileCases,
  {
    name: 'accepts a component',
    code: `${CORE_IMPORT} @Component({ template: '' }) class Room { ${PUBLIC_SIGNAL} }`
  },
  {
    name: 'accepts a directive',
    code: `${CORE_IMPORT} @Directive({ selector: '[appRoom]' }) class Room { ${PUBLIC_SIGNAL} }`
  },
  {
    name: 'accepts a pipe that can be injected too',
    code: `${CORE_IMPORT} @Injectable() @Pipe({ name: 'room' }) class Room { ${PUBLIC_SIGNAL} }`
  },
  {
    name: 'accepts a class without a decorator',
    code: `${CORE_IMPORT} class Room { ${PUBLIC_SIGNAL} }`
  },
  {
    name: 'accepts a class with a decorator of another package',
    code: `import { signal } from '@angular/core'; import { Injectable } from '@nestjs/common'; @Injectable() class Room { ${PUBLIC_SIGNAL} }`
  },
  {
    name: 'accepts a local function called signal',
    code: `import { Service } from '@angular/core'; const signal = (value) => value; @Service() class Room { ${PUBLIC_SIGNAL} }`
  },
  {
    name: 'accepts a signal of another package',
    code: `import { Service } from '@angular/core'; import { signal } from '@preact/signals'; @Service() class Room { ${PUBLIC_SIGNAL} }`
  },
  {
    name: 'accepts a parameter that hides the signal of Angular',
    code: `${CORE_IMPORT} const create = (signal) => { @Service() class Room { ${PUBLIC_SIGNAL} } return Room; };`
  },
  {
    name: 'accepts a local type called WritableSignal',
    code: "import { Service } from '@angular/core'; type WritableSignal<T> = T; @Service() class Room { public count: WritableSignal<number>; }"
  }
];

const invalid: RuleTester.InvalidTestCase[] = [
  ...wrongCases,
  {
    name: 'says how to hand out a signal',
    code: `${CORE_IMPORT} @Service() class Room { ${PUBLIC_SIGNAL} }`,
    errors: [messageError]
  },
  {
    name: 'reports a service of a workspace below a folder named test',
    filename: workspace.file('test/shop/libs/core/src/room.service.ts'),
    code: serviceWith(PUBLIC_SIGNAL),
    errors: [countError]
  },
  {
    name: 'reports the name of a field',
    code: serviceWith(PUBLIC_SIGNAL),
    errors: [fieldPlace]
  },
  {
    name: 'reports the name of a parameter property without its type',
    code: serviceWith('public constructor(public count: WritableSignal<number>, private page: Page) {}'),
    errors: [parameterPlace]
  },
  {
    name: 'reports each member once',
    code: serviceWith('public first = signal(0); public readonly second: WritableSignal<number> = signal(0);'),
    errors: [writableError('first'), writableError('second')]
  },
  {
    name: 'names a computed member by its source text',
    code: serviceWith('public readonly [KEY] = signal(0);'),
    errors: [writableError('KEY')]
  },
  {
    name: 'reports an injectable class',
    code: `${CORE_IMPORT} @Injectable({ providedIn: 'root' }) class Room { ${PUBLIC_SIGNAL} }`,
    errors: [countError]
  },
  {
    name: 'reports a class expression',
    code: `${CORE_IMPORT} export const Room = @Service() class { ${PUBLIC_SIGNAL} };`,
    errors: [countError]
  },
  {
    name: 'knows the names of Angular under another local name',
    code: "import { Injectable as Shared, signal as state } from '@angular/core'; @Shared() class Room { public count = state(0); }",
    errors: [countError]
  },
  {
    name: 'knows the types of Angular under another local name',
    code: "import { Service, type WritableSignal as State } from '@angular/core'; @Service() class Room { public count: State<number>; }",
    errors: [countError]
  },
  {
    name: 'knows the names of Angular behind a namespace import',
    code: "import * as ng from '@angular/core'; @ng.Service() class Room { public count = ng.signal(0); }",
    errors: [countError]
  },
  {
    name: 'knows the types of Angular behind a namespace import',
    code: "import * as ng from '@angular/core'; @ng.Service() class Room { public count: ng.WritableSignal<number>; }",
    errors: [countError]
  },
  {
    name: 'reports a service in a library whose name ends with a test word',
    filename: 'src/latest/room.service.ts',
    code: serviceWith(PUBLIC_SIGNAL),
    errors: [countError]
  }
];

ruleTester.run('no-public-writable-signal', rule, { valid, invalid });
