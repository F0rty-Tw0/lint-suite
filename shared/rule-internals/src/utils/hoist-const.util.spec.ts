import assert from 'node:assert/strict';

import { test } from 'vitest';

import type { HoistRequest } from '../common/hoist.type.ts';
import { fixedCode } from '../test/utils/marked-node.spec.util.ts';
import { hoistConst } from './hoist-const.util.ts';

type RequestOptions = Pick<HoistRequest, 'includesSkippedCalls'>;

const hoistedCode = (marked: string, options: RequestOptions = {}): string | null => {
  return fixedCode(marked, ({ node, sourceCode }) => hoistConst({ node, name: 'value', sourceCode, ...options }));
};

test('puts the constant above the statement with its indentation and line break', () => {
  assert.equal(hoistedCode('{\r\n  run(«a || b»);\r\n}'), '{\r\n  const value = a || b;\r\n  run(value);\r\n}');
});

test('puts the constant above an export', () => {
  assert.equal(hoistedCode('export const x = «a»;'), 'const value = a;\nexport const x = value;');
  assert.equal(hoistedCode('export default run(«a»);'), 'const value = a;\nexport default run(value);');
});

test('puts the constant above the decorator of an exported class', () => {
  assert.equal(hoistedCode('@dec export class A extends run(«a») {}'), 'const value = a;\n@dec export class A extends run(value) {}');
  assert.equal(hoistedCode('export class A extends run(«a») {}'), 'const value = a;\nexport class A extends run(value) {}');
});

test('keeps a comma expression in parentheses', () => {
  assert.equal(hoistedCode('run((«a, b»));'), 'const value = (a, b);\nrun((value));');
});

test('keeps the name apart from the words around it', () => {
  assert.equal(hoistedCode('async () => { await«[a, b]».c; };'), 'async () => { const value = [a, b];\nawait value.c; };');
  assert.equal(hoistedCode('run("a" in«`${b}`».c);'), 'const value = `${b}`;\nrun("a" in value.c);');
  assert.equal(hoistedCode('run(«load()»in a);'), 'const value = load();\nrun(value in a);');
});

test.each([
  '// @ts-expect-error\n(«a || b»).c;',
  '// oxlint-disable-next-line x\nrun(«a»);',
  'run(«a»); // eslint-disable-line x',
  '// @ts-ignore\n@dec\nexport class A extends run(«a») {}',
  'run(\n  // @ts-expect-error\n  «a»,\n  b\n);'
])('has no fix that moves code away from the directive in %s', (marked) => {
  assert.equal(hoistedCode(marked), null);
});

test('moves code below a directive for another line', () => {
  const marked = 'if («a») {\n  // @ts-expect-error\n  run();\n}';
  const expected = 'const value = a;\nif (value) {\n  // @ts-expect-error\n  run();\n}';

  assert.equal(hoistedCode(marked), expected);
});

test('has no fix where the code cannot move', () => {
  assert.equal(hoistedCode('run((x) => «x || a»);'), null);
});

test('moves code that can be skipped only when it has no effect', () => {
  assert.equal(hoistedCode('x && run(«a»);'), 'const value = a;\nx && run(value);');
  assert.equal(hoistedCode('x && run(«load()»);'), null);
  assert.equal(hoistedCode('x || run(«load()»);', { includesSkippedCalls: true }), 'const value = load();\nx || run(value);');
});
