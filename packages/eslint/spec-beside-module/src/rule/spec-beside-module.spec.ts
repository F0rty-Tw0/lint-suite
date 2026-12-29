import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { RuleTester } from 'eslint';
import type { Linter } from 'eslint';
import tseslint from 'typescript-eslint';
import { afterAll, describe, test } from 'vitest';

import plugin from '../index.ts';

RuleTester.describe = describe;
RuleTester.it = test;
RuleTester.itOnly = test.only;

// The workspace lies in a folder named `test`, which must not count as a test folder.
const FILES = [
  'src/orders/order.ts',
  'src/orders/README.md',
  'src/covered/order.ts',
  'src/covered/order.spec.ts',
  'src/parts/order.ts',
  'src/parts/order.pricing.spec.ts',
  'src/service/order.ts',
  'src/service/order.service.ts',
  'src/service/order.service.spec.ts'
];

const temporary = mkdtempSync(join(tmpdir(), 'lint-suite-spec-beside-module-'));
const directory = realpathSync(temporary);
const workspace = join(directory, 'test', 'shop');

for (const path of ['nx.json', 'package.json', ...FILES]) {
  const file = join(workspace, path);

  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, '{}');
}

afterAll(() => {
  rmSync(directory, { force: true, recursive: true });
});

const ORDER = 'src/orders/order.ts';
const ARROW = 'export const total = (n: number): number => n * 2;';

const languageOptions: Linter.LanguageOptions = {
  ecmaVersion: 'latest',
  parser: tseslint.parser,
  sourceType: 'module'
};

const ruleTester = new RuleTester({ languageOptions });
const rule = plugin.rules?.['spec-beside-module'];

if (!rule) throw new Error('The plugin has no rule spec-beside-module.');

const validCase = (name: string, code: string, path = ORDER, ignore: string[] = []): RuleTester.ValidTestCase => {
  // `join` writes the separators of the system, so on Windows the file name holds backslashes.
  const filename = join(workspace, path);
  const options = [{ ignore }];
  const testCase: RuleTester.ValidTestCase = { name, code, filename, options };

  return testCase;
};

const reportOf = (module: string, spec: string): RuleTester.TestCaseError => {
  const message = `No spec for '${module}'. Add '${spec}' beside it, or list the file under 'ignore' when an integration spec covers it.`;
  const error: RuleTester.TestCaseError = { message, line: 1, column: 1 };

  return error;
};

const invalidCase = (name: string, code: string, path = ORDER, ignore: string[] = []): RuleTester.InvalidTestCase => {
  const filename = join(workspace, path);
  const options = [{ ignore }];
  const errors = [reportOf('order.ts', 'order.spec.ts')];
  const testCase: RuleTester.InvalidTestCase = { name, code, filename, options, errors };

  return testCase;
};

const valid: RuleTester.ValidTestCase[] = [
  validCase('accepts a file with a spec beside it', ARROW, 'src/covered/order.ts'),
  validCase('accepts a file with a spec for one part beside it', ARROW, 'src/parts/order.ts'),
  validCase('accepts a service with its own spec', ARROW, 'src/service/order.service.ts'),
  validCase('accepts a file without a class or function', 'export const RATE = 2;'),
  validCase('accepts a file with only a function type', 'export declare function total(n: number): number;'),
  validCase('accepts a file that `ignore` names', ARROW, ORDER, [ORDER]),
  validCase('accepts a file that an `ignore` glob matches', ARROW, ORDER, ['src/orders/**']),
  validCase('accepts a file in a test folder', ARROW, 'src/test/order.ts'),
  validCase('accepts a file outside `src/`', ARROW, 'tools/order.ts'),
  validCase('accepts a code block inside another file', ARROW, 'src/orders/README.md/0.ts')
];

const invalid: RuleTester.InvalidTestCase[] = [
  invalidCase('reports an arrow with an expression body', ARROW),
  invalidCase('reports a function declaration', 'export function total(): number { return 2; }'),
  invalidCase('reports a function expression', 'export const total = function (): number { return 2; };'),
  invalidCase('reports a class', 'export class Order {}'),
  invalidCase('reports a class expression', 'export const Order = class {};'),
  invalidCase('reports a nested callback', 'export const totals = [1].map((n) => n * 2);'),
  invalidCase('reports two functions once, on line 1', `\n\n${ARROW}\nexport const half = (n: number): number => n / 2;`),
  invalidCase('reports a file whose only spec belongs to its service', ARROW, 'src/service/order.ts'),
  invalidCase('reports a file that `ignore` does not match', ARROW, ORDER, ['src/order.ts']),
  invalidCase('reports a file in a folder that does not exist yet', ARROW, 'src/new/order.ts'),
  {
    name: 'reports with the default options',
    code: ARROW,
    filename: join(workspace, ORDER),
    errors: [reportOf('order.ts', 'order.spec.ts')]
  }
];

ruleTester.run('spec-beside-module/spec-beside-module', rule, { valid, invalid });
