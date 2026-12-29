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
  'src/domain-logic/order.ts',
  'src/domain-logic/README.md',
  'src/domain-logic/covered/order.ts',
  'src/domain-logic/covered/order.spec.ts',
  'src/domain-logic/parts/order.ts',
  'src/domain-logic/parts/order.pricing.spec.ts',
  'src/domain-logic/service/order.ts',
  'src/domain-logic/service/order.service.ts',
  'src/domain-logic/service/order.service.spec.ts'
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

const ORDER = 'src/domain-logic/order.ts';
const NO_LAYER = 'src/orders/order.ts';
const ARROW = 'export const total = (n: number): number => n * 2;';
const DECISION = 'export const total = (n?: number): number => n ?? 2;';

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

// Folders whose files need a decision to be reported.
const DECISION_FOLDERS = [
  'src/feature',
  'src/feature-orders',
  'src/ui',
  'src/ui-kit',
  'src/data-access',
  'src/orders',
  'src/utils/ui',
  'src/domain-logic/data-access',
  'libs/shared/utils/src',
  'src/libs/utils/src',
  'apps/a/src/utils/src'
];

const STRICT_FOLDERS = [
  'src/orders/domain-logic',
  'src/utils',
  'src/utils/dates',
  'src/feature/orders/utils',
  'src/data-access/domain-logic',
  'libs/shared/ui/src/lib/utils'
];

const DECISIONS: Record<string, string> = {
  if: 'if (n) return 1;',
  ternary: 'return n ? 1 : 2;',
  switch: 'switch (n) { default: return 1; }',
  for: 'for (;;) return 1;',
  'for-of': 'for (const one of [n]) return one;',
  'for-in': 'for (const key in [n]) return key;',
  while: 'while (n) return 1;',
  'do-while': 'do { n--; } while (n);',
  try: 'try { return n; } finally { n = 1; }',
  '&&': 'return n && 1;',
  '||': 'return n || 1;',
  '??': 'return n ?? 1;',
  '&&=': 'n &&= 1;',
  '||=': 'n ||= 1;',
  '??=': 'n ??= 1;'
};

const acceptedFolders = DECISION_FOLDERS.map((folder) => {
  return validCase(`accepts a function without a decision in ${folder}`, ARROW, `${folder}/order.ts`);
});

const reportedFolders = DECISION_FOLDERS.map((folder) => {
  return invalidCase(`reports a function with a decision in ${folder}`, DECISION, `${folder}/order.ts`);
});

const strictFolders = STRICT_FOLDERS.map((folder) => {
  return invalidCase(`reports a function without a decision in ${folder}`, ARROW, `${folder}/order.ts`);
});

const decisions = Object.entries(DECISIONS).map(([name, body]) => {
  return invalidCase(`reports a file outside a layer with ${name}`, `export function total(n) { ${body} }`, NO_LAYER);
});

const valid: RuleTester.ValidTestCase[] = [
  ...acceptedFolders,
  validCase('accepts optional chaining outside a layer', 'export const total = (a?: Order) => a?.b?.();', NO_LAYER),
  validCase('accepts a comparison outside a layer', 'export const isLarge = (n: number): boolean => n > 2;', NO_LAYER),
  validCase('accepts an arithmetic assignment outside a layer', 'export function add(n) { n += 1; n = 2; }', NO_LAYER),
  validCase('accepts a conditional type outside a layer', `type Id<T> = T extends 1 ? 1 : 2;\n${ARROW}`, NO_LAYER),
  validCase('accepts a decision without a class or function', 'export const RATE = globalThis.rate ?? 2;', NO_LAYER),
  validCase('accepts a file with a spec beside it', ARROW, 'src/domain-logic/covered/order.ts'),
  validCase('accepts a file with a spec for one part beside it', ARROW, 'src/domain-logic/parts/order.ts'),
  validCase('accepts a service with its own spec', ARROW, 'src/domain-logic/service/order.service.ts'),
  validCase('accepts a file without a class or function', 'export const RATE = 2;'),
  validCase('accepts a file with only a function type', 'export declare function total(n: number): number;'),
  validCase('accepts a file that `ignore` names', ARROW, ORDER, [ORDER]),
  validCase('accepts a file that an `ignore` glob matches', ARROW, ORDER, ['src/domain-logic/**']),
  validCase('accepts a file in a test folder', DECISION, 'src/domain-logic/test/order.ts'),
  validCase('accepts a file outside `src/`', DECISION, 'tools/domain-logic/order.ts'),
  validCase('accepts a code block inside another file', ARROW, 'src/domain-logic/README.md/0.ts')
];

const invalid: RuleTester.InvalidTestCase[] = [
  ...reportedFolders,
  ...strictFolders,
  ...decisions,
  invalidCase('reports a class with a decision outside a layer', 'export class Order { rate = globalThis.rate ?? 2; }', NO_LAYER),
  invalidCase('reports an arrow with an expression body', ARROW),
  invalidCase('reports a function declaration', 'export function total(): number { return 2; }'),
  invalidCase('reports a function expression', 'export const total = function (): number { return 2; };'),
  invalidCase('reports a class', 'export class Order {}'),
  invalidCase('reports a class expression', 'export const Order = class {};'),
  invalidCase('reports a nested callback', 'export const totals = [1].map((n) => n * 2);'),
  invalidCase('reports two functions once, on line 1', `\n\n${ARROW}\nexport const half = (n: number): number => n / 2;`),
  invalidCase('reports a file whose only spec belongs to its service', ARROW, 'src/domain-logic/service/order.ts'),
  invalidCase('reports a file that `ignore` does not match', ARROW, ORDER, ['src/order.ts']),
  invalidCase('reports a file in a folder that does not exist yet', ARROW, 'src/domain-logic/new/order.ts'),
  {
    name: 'reports with the default options',
    code: ARROW,
    filename: join(workspace, ORDER),
    errors: [reportOf('order.ts', 'order.spec.ts')]
  }
];

ruleTester.run('spec-beside-module/spec-beside-module', rule, { valid, invalid });
