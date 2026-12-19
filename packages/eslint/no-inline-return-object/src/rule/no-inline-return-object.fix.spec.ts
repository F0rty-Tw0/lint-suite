import type { RuleTester } from 'eslint';

import { fixed, inlineReturnObjectError, reportedOnly, rule, ruleTester, suggested } from './test/utils/fix-cases.spec.util.ts';

const fixable = [
  fixed(
    'adds a block to an if without braces',
    `function f(): A {\n  if (x) return { a: 1 };\n}`,
    `function f(): A {\n  if (x) {\n    const result: A = { a: 1 };\n\n    return result;\n  }\n}`
  ),
  fixed(
    'adds a block in a switch case',
    `function f(): A {\n  switch (x) {\n    case 1: return { a: 1 };\n  }\n}`,
    `function f(): A {\n  switch (x) {\n    case 1: {\n      const result: A = { a: 1 };\n\n      return result;\n    }\n  }\n}`
  ),
  fixed(
    'ignores an undeclared result outside the new braces of a return',
    `function f(): A {\n  use(result);\n  if (x) return { a: 1 };\n}`,
    `function f(): A {\n  use(result);\n  if (x) {\n    const result: A = { a: 1 };\n\n    return result;\n  }\n}`
  ),
  fixed(
    'adds a block to a loop without braces',
    `function f(): A {\n  for (const a of b) return { a };\n}`,
    `function f(): A {\n  for (const a of b) {\n    const result: A = { a };\n\n    return result;\n  }\n}`
  ),
  fixed(
    'adds a block to a return without a semicolon on its own line',
    `function f(): A {\n  if (x)\n    return { a: 1 }\n  g();\n}`,
    `function f(): A {\n  if (x)\n    {\n      const result: A = { a: 1 };\n\n      return result;\n    }\n  g();\n}`
  ),
  fixed(
    'uses the innermost type of nested promises in an async function',
    `const f = async (): Promise<Promise<A>> => ({ a: 1 });`,
    `const f = async (): Promise<Promise<A>> => {\n  const result: A = { a: 1 };\n\n  return result;\n};`
  ),
  fixed(
    'fixes a return in a function with a declared type',
    `function f(): A {\n  return { a: 1 };\n}`,
    `function f(): A {\n  const result: A = { a: 1 };\n\n  return result;\n}`
  ),
  fixed(
    'fixes an arrow with a declared type',
    `const f = (): A => ({ a: 1 });`,
    `const f = (): A => {\n  const result: A = { a: 1 };\n\n  return result;\n};`
  ),
  fixed(
    'fixes a return in an if block',
    `function f(): A {\n  if (x) {\n    return { a: 1 };\n  }\n}`,
    `function f(): A {\n  if (x) {\n    const result: A = { a: 1 };\n\n    return result;\n  }\n}`
  ),
  fixed(
    'fixes a nested method in a CRLF file',
    `class C {\r\n  f(): A {\r\n    return { a: 1 };\r\n  }\r\n}`,
    `class C {\r\n  f(): A {\r\n    const result: A = { a: 1 };\r\n\r\n    return result;\r\n  }\r\n}`
  ),
  fixed(
    'uses the promised type of an async function',
    `const f = async (): Promise<A<B>> => ({ a: 1 });`,
    `const f = async (): Promise<A<B>> => {\n  const result: A<B> = { a: 1 };\n\n  return result;\n};`
  ),
  fixed(
    'keeps the Promise type of a function that is not async',
    `const f = (): Promise<A> => ({ a: 1 });`,
    `const f = (): Promise<A> => {\n  const result: Promise<A> = { a: 1 };\n\n  return result;\n};`
  ),
  fixed(
    'uses a type parameter of the function',
    `function f<T>(a: T): Box<T> {\n  return { a };\n}`,
    `function f<T>(a: T): Box<T> {\n  const result: Box<T> = { a };\n\n  return result;\n}`
  ),
  fixed(
    'replaces every pair of parentheses around an arrow body',
    `const f = (): A => (({ a: 1 }));`,
    `const f = (): A => {\n  const result: A = { a: 1 };\n\n  return result;\n};`
  ),
  fixed(
    'replaces the parentheses around a returned object',
    `function f(): A {\n  return (({ a: 1 }))\n}`,
    `function f(): A {\n  const result: A = { a: 1 };\n\n  return result;\n}`
  ),
  fixed(
    'keeps a comment inside the object',
    `const f = (): A => ({ a: 1 /* one */ });`,
    `const f = (): A => {\n  const result: A = { a: 1 /* one */ };\n\n  return result;\n};`
  ),
  fixed(
    'ignores a result in a sibling block',
    `function f(): A {\n  if (x) {\n    const result = 1;\n    use(result);\n  }\n  return { a: 1 };\n}`,
    `function f(): A {\n  if (x) {\n    const result = 1;\n    use(result);\n  }\n  const result: A = { a: 1 };\n\n  return result;\n}`
  ),
  fixed(
    'ignores a key named result',
    `const f = (): A => ({ result: 1 });`,
    `const f = (): A => {\n  const result: A = { result: 1 };\n\n  return result;\n};`
  ),
  fixed(
    'ignores an undeclared result that the new constant cannot reach',
    `use(result);\nconst f = (): A => ({ a: 1 });`,
    `use(result);\nconst f = (): A => {\n  const result: A = { a: 1 };\n\n  return result;\n};`
  ),
  fixed(
    'ignores a local type that the return cannot see',
    `function f(): A {\n  if (x) {\n    type A = B;\n  }\n  return { a: 1 };\n}`,
    `function f(): A {\n  if (x) {\n    type A = B;\n  }\n  const result: A = { a: 1 };\n\n  return result;\n}`
  )
];

const suggestible = [
  suggested(
    'leaves out a type predicate',
    `const f = (x: unknown): x is A => ({ a: x });`,
    `const f = (x: unknown): x is A => {\n  const result = { a: x };\n\n  return result;\n};`
  ),
  suggested(
    'leaves out a type that the body declares above the block of the return',
    `function f(): A {\n  type A = B;\n  {\n    return { a: 1 };\n  }\n}`,
    `function f(): A {\n  type A = B;\n  {\n    const result = { a: 1 };\n\n    return result;\n  }\n}`
  ),
  suggested(
    'adds a block without a type when the function declares none',
    `function f() {\n  if (x) return { a: 1 };\n}`,
    `function f() {\n  if (x) {\n    const result = { a: 1 };\n\n    return result;\n  }\n}`
  ),
  suggested(
    'leaves out the type of an async function that does not declare a Promise',
    `async function f(): Task<A> {\n  return { a: 1 };\n}`,
    `async function f(): Task<A> {\n  const result = { a: 1 };\n\n  return result;\n}`
  ),
  suggested(
    'leaves out the type of a generator',
    `function* f(): Generator<B, A> {\n  return { a: 1 };\n}`,
    `function* f(): Generator<B, A> {\n  const result = { a: 1 };\n\n  return result;\n}`
  ),
  suggested(
    'leaves out a type that the body declares again',
    `function f(): A {\n  type A = B;\n  return { a: 1 };\n}`,
    `function f(): A {\n  type A = B;\n  const result = { a: 1 };\n\n  return result;\n}`
  ),
  suggested(
    'leaves out a type argument that a block declares again',
    `function f(): Box<A> {\n  {\n    class A {}\n    return { a: 1 };\n  }\n}`,
    `function f(): Box<A> {\n  {\n    class A {}\n    const result = { a: 1 };\n\n    return result;\n  }\n}`
  ),
  suggested(
    'leaves out a typeof type',
    `function f(a: A | B): typeof a {\n  return { a: 1 };\n}`,
    `function f(a: A | B): typeof a {\n  const result = { a: 1 };\n\n  return result;\n}`
  ),
  suggested(
    'adds a block to a top-level return',
    `if (x) return { a: 1 };`,
    `if (x) {\n  const result = { a: 1 };\n\n  return result;\n}`
  ),
  suggested(
    'does not fix a return before a function that can get its own result',
    `function f(): A {\n  return { a: g() };\n  function g() {}\n}`,
    `function f(): A {\n  const result: A = { a: g() };\n\n  return result;\n  function g() {}\n}`
  ),
  suggested(
    'does not take the type of an outer function',
    `function f(): A {\n  const g = () => ({ a: 1 });\n}`,
    `function f(): A {\n  const g = () => {\n    const result = { a: 1 };\n\n    return result;\n  };\n}`
  )
];

const unfixable = [
  reportedOnly(
    'only reports when the function has a variable result',
    `function f(): A {\n  const result = 1;\n  return { a: 1 };\n}`
  ),
  reportedOnly('only reports when the module has a variable result', `const result = 1;\nconst f = (): A => ({ a: 1 });`),
  reportedOnly('only reports when a parameter is named result', `const f = (result: B): A => ({ a: 1 });`),
  reportedOnly('only reports when the object reads an undeclared result', `const f = (): A => ({ result });`),
  reportedOnly('only reports when the block reads an undeclared result', `function f(): A {\n  use(result);\n  return { a: 1 };\n}`),
  reportedOnly('only reports a comment after return', `function f(): A {\n  return /* one */ { a: 1 };\n}`),
  reportedOnly('only reports a comment inside the parentheses', `const f = (): A => (\n  // one\n  { a: 1 }\n);`),
  reportedOnly('only reports a comment in an arrow without a type', `const f = () => (/* one */ { a: 1 });`)
];

const firstReturnSuggestion: RuleTester.SuggestionOutput = {
  messageId: 'inlineReturnObject',
  output: `function f(): A {\n  const result: A = { a: 1 };\n\n  return result;\n  return { a: 2 };\n}`
};
const twoReturnsErrors: RuleTester.TestCaseError[] = [
  { ...inlineReturnObjectError, suggestions: [firstReturnSuggestion] },
  inlineReturnObjectError
];
const twoReturns: RuleTester.InvalidTestCase = {
  name: 'fixes only the last of two returns in a block',
  code: `function f(): A {\n  return { a: 1 };\n  return { a: 2 };\n}`,
  output: `function f(): A {\n  return { a: 1 };\n  const result: A = { a: 2 };\n\n  return result;\n}`,
  errors: twoReturnsErrors
};

const bothBranches: RuleTester.InvalidTestCase = {
  name: 'adds a block to both branches of an if',
  code: `function f(): A {\n  if (x) return { a: 1 };\n  else return { a: 2 };\n}`,
  output: `function f(): A {\n  if (x) {\n    const result: A = { a: 1 };\n\n    return result;\n  }\n  else {\n    const result: A = { a: 2 };\n\n    return result;\n  }\n}`,
  errors: [inlineReturnObjectError, inlineReturnObjectError]
};

const invalid: RuleTester.InvalidTestCase[] = [...fixable, ...suggestible, ...unfixable, twoReturns, bothBranches];

ruleTester.run('no-inline-return-object/no-inline-return-object: fixes and suggestions', rule, { valid: [], invalid });
