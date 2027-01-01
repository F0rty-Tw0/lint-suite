import type { Linter, RuleTester } from 'eslint';

import { UTIL_FILE } from './test/common/util-purity.const.ts';
import { rule, ruleName, ruleTester } from './test/utils/rule-under-test.spec.util.ts';

const newDateData = { name: 'new Date()' };
const newDateError: RuleTester.TestCaseError = {
  messageId: 'nondeterministic',
  data: newDateData
};

const callError = (name: string): RuleTester.TestCaseError => {
  const data = { name };
  const error: RuleTester.TestCaseError = { messageId: 'impureCall', data };

  return error;
};

const aliasError = (name: string): RuleTester.TestCaseError => {
  const data = { name };
  const error: RuleTester.TestCaseError = { messageId: 'ambientAccess', data };

  return error;
};

const fetchGlobals: Linter.Globals = { fetch: 'readonly' };
const fetchGlobalOptions: Linter.LanguageOptions = { globals: fetchGlobals };

const queueMicrotaskError = callError('queueMicrotask');
const setImmediateError = callError('setImmediate');
const requestAnimationFrameError = callError('requestAnimationFrame');
const fetchCallError = callError('fetch');
const processAliasError = aliasError('process');
const fetchAliasError = aliasError('fetch');
const setTimeoutAliasError = aliasError('setTimeout');
const queueMicrotaskAliasError = aliasError('queueMicrotask');
const globalThisAliasError = aliasError('globalThis');
const matchMediaError = callError('matchMedia');
const injectError = callError('inject');

const browserReadCase = (name: string, code: string): RuleTester.InvalidTestCase => {
  const error = aliasError(name);
  const testCase: RuleTester.InvalidTestCase = {
    name: `reports ${name} in ${code}`,
    filename: UTIL_FILE,
    code,
    errors: [error]
  };

  return testCase;
};

const importedCallCase = (name: string, code: string): RuleTester.InvalidTestCase => {
  const error = callError(name);
  const testCase: RuleTester.InvalidTestCase = {
    name: `reports a call of the imported ${name}`,
    filename: UTIL_FILE,
    code,
    errors: [error]
  };

  return testCase;
};

const randomIdData = { name: 'crypto.randomUUID' };
const randomIdError: RuleTester.TestCaseError = { messageId: 'nondeterministic', data: randomIdData };

const valid: RuleTester.ValidTestCase[] = [
  {
    name: 'allows new Date with an argument',
    filename: UTIL_FILE,
    code: `const epoch = new Date(0);`
  },
  {
    name: 'allows a module binding that shadows fetch',
    filename: UTIL_FILE,
    code: `const fetch = (url) => url;\nconst get = fetch;`
  },
  {
    name: 'allows a parameter that shadows process',
    filename: UTIL_FILE,
    code: `const read = (process) => process;`
  },
  {
    name: 'allows process in a type query',
    filename: UTIL_FILE,
    code: `type Env = typeof process;`
  },
  {
    name: 'allows process in a qualified type query',
    filename: UTIL_FILE,
    code: `type Env = typeof process.env;`
  },
  {
    name: 'allows a parameter named like an ambient global',
    filename: UTIL_FILE,
    code: `const labelOf = (location: { city: string }) => location.city;`
  },
  {
    name: 'allows a local variable named like an ambient global',
    filename: UTIL_FILE,
    code: `const lastOf = (orders: string[]) => { const history = [...orders]; return history.at(-1); };`
  },
  {
    name: 'allows calling a parameter named like an impure call',
    filename: UTIL_FILE,
    code: `const load = (fetch: Loader, url: string) => fetch(url);`
  },
  {
    name: 'allows calling a local function named like an impure call',
    filename: UTIL_FILE,
    code: `const fetch = (id: string): string => id;\nfunction inject(name: string): string { return name; }\nconst load = (id: string): string => inject(fetch(id));`
  },
  {
    name: 'allows calling an import from another module named like an impure call',
    filename: UTIL_FILE,
    code: `import { inject, timer } from './text.ts';\nconst load = (text: string): string => timer(inject(text));`
  },
  {
    name: 'allows a parameter named like a source of random values',
    filename: UTIL_FILE,
    code: `const pick = (Math: Dice, Date: Clock): number[] => [Math.random(), Date.now(), new Date()];`
  },
  {
    name: 'allows a computed member whose key is named like a nondeterministic function',
    filename: UTIL_FILE,
    code: `const pick = (random: MathKey, now: ClockKey, randomUUID: CryptoKey): unknown[] => [Math[random], Date[now](), performance[now](), crypto[randomUUID]()];`
  },
  {
    name: 'allows browser types in type positions',
    filename: UTIL_FILE,
    code: `const widthOf = (view: Window, observer: ResizeObserver, state: typeof navigator.onLine): Location => view.location;`
  }
];

const invalid: RuleTester.InvalidTestCase[] = [
  {
    name: 'reports new Date without arguments',
    filename: UTIL_FILE,
    code: `const now = new Date();`,
    errors: [newDateError]
  },
  {
    name: 'reports a queueMicrotask call',
    filename: UTIL_FILE,
    code: `queueMicrotask(() => {});`,
    errors: [queueMicrotaskError]
  },
  {
    name: 'reports a setImmediate call',
    filename: UTIL_FILE,
    code: `setImmediate(() => {});`,
    errors: [setImmediateError]
  },
  {
    name: 'reports a requestAnimationFrame call',
    filename: UTIL_FILE,
    code: `requestAnimationFrame(() => {});`,
    errors: [requestAnimationFrameError]
  },
  {
    name: 'reports a direct fetch call once',
    filename: UTIL_FILE,
    code: `const load = (url) => fetch(url);`,
    errors: [fetchCallError]
  },
  {
    name: 'reports process assigned to an alias',
    filename: UTIL_FILE,
    code: `const p = process;`,
    errors: [processAliasError]
  },
  {
    name: 'reports process destructured into locals',
    filename: UTIL_FILE,
    code: `const { env } = process;`,
    errors: [processAliasError]
  },
  {
    name: 'reports fetch assigned to an alias',
    filename: UTIL_FILE,
    code: `const get = fetch;`,
    errors: [fetchAliasError]
  },
  {
    name: 'reports fetch aliased when declared through language globals',
    filename: UTIL_FILE,
    code: `const get = fetch;`,
    languageOptions: fetchGlobalOptions,
    errors: [fetchAliasError]
  },
  {
    name: 'reports setTimeout assigned to an alias',
    filename: UTIL_FILE,
    code: `const later = setTimeout;`,
    errors: [setTimeoutAliasError]
  },
  {
    name: 'reports queueMicrotask passed as a callback',
    filename: UTIL_FILE,
    code: `const run = (tasks) => tasks.forEach(queueMicrotask);`,
    errors: [queueMicrotaskAliasError]
  },
  {
    name: 'reports globalThis assigned to an alias',
    filename: UTIL_FILE,
    code: `const root = globalThis;`,
    errors: [globalThisAliasError]
  },
  {
    name: 'reports a matchMedia call',
    filename: UTIL_FILE,
    code: `const isDark = () => matchMedia('(prefers-color-scheme: dark)').matches;`,
    errors: [matchMediaError]
  },
  {
    name: 'reports a call of an imported inject',
    filename: UTIL_FILE,
    code: `import { inject } from '@angular/core';\nconst books = () => inject(Books);`,
    errors: [injectError]
  },
  importedCallCase('timer', `import { timer } from 'rxjs';\nconst wait = () => timer(100);`),
  importedCallCase('interval', `import { interval } from 'rxjs';\nconst ticks = () => interval(100);`),
  importedCallCase('animationFrames', `import { animationFrames } from 'rxjs';\nconst frames = () => animationFrames();`),
  importedCallCase('wait', `import { timer as wait } from 'rxjs';\nconst later = () => wait(100);`),
  importedCallCase('setTimeout', `import { setTimeout } from 'node:timers';\nconst later = (run) => setTimeout(run, 1);`),
  {
    name: 'reports randomUUID of an imported crypto',
    filename: UTIL_FILE,
    code: `import crypto from 'node:crypto';\nconst id = () => crypto.randomUUID();`,
    errors: [randomIdError]
  },
  browserReadCase('navigator', 'const language = () => navigator.language;'),
  browserReadCase('location', 'const path = () => location.pathname;'),
  browserReadCase('history', 'const back = () => history.back();'),
  browserReadCase('CSS', `const hasGrid = () => CSS.supports('display', 'grid');`),
  browserReadCase('MutationObserver', 'const watch = (react) => new MutationObserver(react);'),
  browserReadCase('ResizeObserver', 'const watch = (react) => new ResizeObserver(react);'),
  browserReadCase('IntersectionObserver', 'const watch = (react) => new IntersectionObserver(react);')
];

ruleTester.run(ruleName, rule, { valid, invalid });
