import type { RuleTester } from 'eslint';

import { fixed, reportedOnly, rule, ruleTester, suggested } from './test/utils/fix-cases.spec.util.ts';

/** An arrow that returns `type`, before and after the fix. `before` declares the type. */
const named = (before: string, type: string, name: string, object = '{ a: 1 }'): RuleTester.InvalidTestCase => {
  const title = `uses ${name} for ${type} after ${before}`;
  const code = `${before}\nconst f = (): ${type} => (${object});`;
  const output = `${before}\nconst f = (): ${type} => {\n  const ${name}: ${type} = ${object};\n\n  return ${name};\n};`;

  return fixed(title, code, output);
};

const typeNames = [
  named('type Status = B;', 'Status', 'status'),
  named('interface OrderLine {}', 'OrderLine', 'orderLine'),
  named("import type { User } from './user.ts';", 'User', 'user'),
  named('type Box<T> = B;', 'Box<number>', 'box'),
  named('type HTMLPage = B;', 'HTMLPage', 'htmlPage'),
  named('type URL = B;', 'URL', 'url')
];

const fallbacks = [
  named('', 'Partial<B>', 'result'),
  named('', '{ a: number }', 'result'),
  named('type Status = B;', 'Status | null', 'result'),
  named("import type * as Api from './api.ts';", 'Api.Status', 'result'),
  named('type A = B;', 'A', 'result'),
  named('type Class = B;', 'Class', 'result'),
  named('type Undefined = B;', 'Undefined', 'result'),
  named('type status = B;', 'status', 'result'),
  named('type Status = B; const status = 1;', 'Status', 'result'),
  named('type Status = B;', 'Status', 'result', '{ status }'),
  named('type User = B;', 'User', 'result', '{ ids: users.map((user) => user.id) }')
];

const otherCases = [
  fixed(
    'uses the promised type of an async function',
    `type Status = B;\nasync function f(): Promise<Status> {\n  return { a: 1 };\n}`,
    `type Status = B;\nasync function f(): Promise<Status> {\n  const status: Status = { a: 1 };\n\n  return status;\n}`
  ),
  fixed(
    'uses result when a parameter has the name of the type',
    `type Status = B;\nconst f = (status: C): Status => ({ a: 1 });`,
    `type Status = B;\nconst f = (status: C): Status => {\n  const result: Status = { a: 1 };\n\n  return result;\n};`
  ),
  fixed(
    'uses result when the function has the name of the type',
    `type Status = B;\nconst status = (): Status => ({ a: 1 });`,
    `type Status = B;\nconst status = (): Status => {\n  const result: Status = { a: 1 };\n\n  return result;\n};`
  ),
  fixed(
    'uses the name of the type when result is in use',
    `type Status = B;\nconst f = (result: C): Status => ({ a: result });`,
    `type Status = B;\nconst f = (result: C): Status => {\n  const status: Status = { a: result };\n\n  return status;\n};`
  ),
  suggested(
    'uses result when the body declares the type again',
    `type Status = B;\nfunction f(): Status {\n  type Status = C;\n  return { a: 1 };\n}`,
    `type Status = B;\nfunction f(): Status {\n  type Status = C;\n  const result = { a: 1 };\n\n  return result;\n}`
  ),
  reportedOnly('only reports when both names are in use', `type Status = B;\nconst f = (status: C, result: C): Status => ({ a: 1 });`),
  reportedOnly('only reports when the object declares its own result', `const f = (): A => ({ a: b.map((result) => result.c) });`)
];

const invalid = [...typeNames, ...fallbacks, ...otherCases];

ruleTester.run('no-inline-return-object/no-inline-return-object: names', rule, { valid: [], invalid });
