import { fixed, rule, ruleTester, suggested } from './test/utils/fix-cases.spec.util.ts';

const BEFORE_ARROW = [
  '// eslint-disable-next-line no-undef -- a reason',
  '// oxlint-disable-next-line no-undef',
  '// @ts-expect-error',
  '// @ts-ignore',
  '/* @ts-ignore */',
  '/** @ts-ignore */',
  '/* a reason\n@ts-expect-error */',
  '// @ts-expect-error\n// a reason',
  '// @ts-ignore\n'
];

const ON_LAST_LINE = ['// eslint-disable-line no-undef', '/* eslint-disable-line no-undef */', '// oxlint-disable-line no-undef'];

const arrowCases = BEFORE_ARROW.map((directive) => {
  const name = `does not fix an arrow below ${directive}`;
  const code = `${directive}\nconst f = (): A => ({ a: b });`;
  const output = `${directive}\nconst f = (): A => {\n  const result: A = { a: b };\n\n  return result;\n};`;

  return suggested(name, code, output);
});

const arrowEndCases = ON_LAST_LINE.map((directive) => {
  const name = `does not fix an arrow before ${directive}`;
  const code = `const f = (): A => ({ a: b }); ${directive}`;
  const output = `const f = (): A => {\n  const result: A = { a: b };\n\n  return result;\n}; ${directive}`;

  return suggested(name, code, output);
});

const returnEndCases = ON_LAST_LINE.map((directive) => {
  const name = `does not fix a return before ${directive}`;
  const code = `function f(): A {\n  return { a: b }; ${directive}\n}`;
  const output = `function f(): A {\n  const result: A = { a: b };\n\n  return result; ${directive}\n}`;

  return suggested(name, code, output);
});

const otherCases = [
  suggested(
    'does not fix an if without braces before a directive on its line',
    `function f(): A {\n  if (x) return { a: b }; // eslint-disable-line no-undef\n}`,
    `function f(): A {\n  if (x) {\n    const result: A = { a: b };\n\n    return result;\n  } // eslint-disable-line no-undef\n}`
  ),
  suggested(
    'does not fix an arrow with a directive inside the first line of the object',
    `const f = (x: any): A => ({ // eslint-disable-line no-undef\n  a: x\n});`,
    `const f = (x: any): A => {\n  const result: A = { // eslint-disable-line no-undef\n  a: x\n};\n\n  return result;\n};`
  ),
  suggested(
    'does not fix an arrow with a directive between the arrow and a multi-line object',
    `const f = (): A =>\n  // @ts-expect-error\n  ({\n    a: b\n  });`,
    `const f = (): A =>\n  // @ts-expect-error\n  {\n  const result: A = {\n    a: b\n  };\n\n  return result;\n};`
  ),
  suggested(
    'does not fix a return below a directive',
    `function f(): A {\n  // @ts-expect-error\n  return { a: b };\n}`,
    `function f(): A {\n  // @ts-expect-error\n  const result: A = { a: b };\n\n  return result;\n}`
  ),
  suggested(
    'does not repeat a type that needs a directive',
    `// eslint-disable-next-line\nfunction f(): any {\n  return { a: 1 };\n}`,
    `// eslint-disable-next-line\nfunction f(): any {\n  const result: any = { a: 1 };\n\n  return result;\n}`
  )
];

const unrelatedCases = [
  fixed(
    'fixes an arrow below a directive for the line above it',
    `a(); // eslint-disable-line\nconst f = (): A => ({ a: 1 });`,
    `a(); // eslint-disable-line\nconst f = (): A => {\n  const result: A = { a: 1 };\n\n  return result;\n};`
  ),
  fixed(
    'fixes an arrow with a directive for another statement',
    `// @ts-expect-error\na();\nconst f = (): A => ({ a: 1 });`,
    `// @ts-expect-error\na();\nconst f = (): A => {\n  const result: A = { a: 1 };\n\n  return result;\n};`
  ),
  fixed(
    'fixes an object with a directive for a line between its first and last line',
    `const f = (): A => ({\n  // @ts-expect-error\n  a: b,\n  c: 1\n});`,
    `const f = (): A => {\n  const result: A = {\n  // @ts-expect-error\n  a: b,\n  c: 1\n};\n\n  return result;\n};`
  ),
  fixed(
    'fixes an arrow below another comment',
    `// a reason\nconst f = (): A => ({ a: 1 });`,
    `// a reason\nconst f = (): A => {\n  const result: A = { a: 1 };\n\n  return result;\n};`
  )
];

const invalid = [...arrowCases, ...arrowEndCases, ...returnEndCases, ...otherCases, ...unrelatedCases];

ruleTester.run('no-inline-return-object/no-inline-return-object: line directives', rule, { valid: [], invalid });
