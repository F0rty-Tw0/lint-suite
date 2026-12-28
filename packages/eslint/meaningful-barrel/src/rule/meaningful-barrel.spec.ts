import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import type { RuleTester } from 'eslint';
import { afterAll } from 'vitest';

import { reportAt, rule, ruleTester } from './test/utils/rule-under-test.spec.util.ts';

// Nx reads every package.json and project.json in the repository as a project, so these files are written to a temp folder.
const FILES = {
  'package.json': '{ "exports": { "./cart": "./dist/cart/index.js", "./old": "./old/index.js" } }',
  'libs/ui/project.json': '{}',
  'libs/kit/ng-package.json': '{}',
  'broken/package.json': '{ "exports": ',
  'tsconfig.json': '{ "compilerOptions": { "paths": { "@shop/users": ["./src/users/index.ts"] } } }'
};

const temporary = mkdtempSync(join(tmpdir(), 'lint-suite-meaningful-barrel-'));
const directory = realpathSync(temporary);

for (const [path, text] of Object.entries(FILES)) {
  const file = join(directory, path);

  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
}

afterAll(() => {
  rmSync(directory, { force: true, recursive: true });
});

const INNER = 'src/orders/index.ts';
const ONE_FILE = "export * from './a';";
const TWO_FILES = "export * from './a';\nexport * from './b';";

const singleFile = reportAt('singleFile', './a', 1);
const exportAll = reportAt('exportAll', './a', 1);
const secondExportAll = reportAt('exportAll', './b', 2);

const validCase = (name: string, code: string, path = INNER): RuleTester.ValidTestCase => {
  const filename = join(directory, path);
  const testCase: RuleTester.ValidTestCase = { name, code, filename };

  return testCase;
};

const invalidCase = (name: string, code: string, errors: RuleTester.TestCaseError[], path = INNER): RuleTester.InvalidTestCase => {
  const filename = join(directory, path);
  const testCase: RuleTester.InvalidTestCase = { name, code, filename, errors };

  return testCase;
};

const acceptedCase = (path: string): RuleTester.ValidTestCase => validCase(`accepts ${path}`, ONE_FILE, path);

const innerCase = (path: string): RuleTester.InvalidTestCase => {
  return invalidCase(`reports the inner barrel ${path}`, ONE_FILE, [singleFile], path);
};

const ROOT_BARRELS = [
  'index.ts',
  'src/index.ts',
  'src/index.tsx',
  'index.js',
  'libs/ui/src/index.ts',
  'libs/kit/src/index.ts',
  'src/cart/index.ts',
  'old/index.js'
];

const OTHER_FILES = ['src/index.d.ts', 'src/orders/orders.ts', 'src/orders/index.d.ts'];

const INNER_BARRELS = [
  'src/orders/index.tsx',
  'src/orders/index.mts',
  'src/orders/index.js',
  'test/stubs/index.ts',
  'broken/lib/orders/index.ts',
  'broken/index.ts',
  'broken/src/index.ts'
];

const rootCases = ROOT_BARRELS.map(acceptedCase);
const otherFileCases = OTHER_FILES.map(acceptedCase);
const innerCases = INNER_BARRELS.map(innerCase);

const valid: RuleTester.ValidTestCase[] = [
  ...rootCases,
  ...otherFileCases,
  validCase('accepts a barrel that a tsconfig alias names', ONE_FILE, 'src/users/index.ts'),
  validCase('accepts `export *` from two files in a root barrel', TWO_FILES, 'src/index.ts'),
  validCase('accepts named exports from two files', "export { a } from './a';\nexport { b } from './b';"),
  validCase(
    'accepts an exported default import beside a named export',
    "import a from './a';\nexport { a };\nexport { b } from './b';"
  ),
  validCase('accepts an empty file', ''),
  validCase('accepts `export {}`', 'export {};'),
  validCase('accepts a file with a declaration', `${ONE_FILE}\nexport const x = 1;`),
  validCase('accepts a file with an import for its side effects', `${ONE_FILE}\nimport './setup';`),
  validCase('accepts a file with an `export {} from` for its side effects', `${ONE_FILE}\nexport {} from './setup';`),
  validCase('accepts a file with an import it does not export', `${ONE_FILE}\nimport { b } from './b';`),
  validCase('accepts a file that exports one of two imported names', "import { a, b } from './a';\nexport { a };"),
  validCase('accepts a file that exports a name it does not import', `${ONE_FILE}\nexport { x };`),
  validCase('accepts a file with a default export', `${ONE_FILE}\nexport default 1;`),
  validCase('accepts a file with a directive', `'use client';\n${ONE_FILE}`)
];

const invalid: RuleTester.InvalidTestCase[] = [
  ...innerCases,
  invalidCase('reports `export *` from one file', ONE_FILE, [singleFile]),
  invalidCase('reports a named export from one file', "export { a } from './a';", [singleFile]),
  invalidCase('reports a type export from one file', "export type { A } from './a';", [singleFile]),
  invalidCase('reports one file once', "export { a } from './a';\nexport { b } from './a';", [singleFile]),
  invalidCase('reports an import that is exported under another name', "import { a } from './a';\nexport { a as b };", [singleFile]),
  invalidCase('reports an exported default import', "import a from './a';\nexport { a };", [singleFile]),
  invalidCase('reports each `export *`', TWO_FILES, [exportAll, secondExportAll]),
  invalidCase('reports `export *` beside a named export', "export * from './a';\nexport { b } from './b';", [exportAll]),
  invalidCase('reports `export * as` beside a named export', "export * as a from './a';\nexport { b } from './b';", [exportAll]),
  invalidCase('reports `export type *` beside a named export', "export type * from './a';\nexport { b } from './b';", [exportAll]),
  invalidCase(
    'reports an exported `import * as` beside a named export',
    "import * as a from './a';\nexport { b } from './b';\nexport { a };",
    [exportAll]
  ),
  invalidCase(
    'reports an exported default and `* as` import beside a named export',
    "import a, * as all from './a';\nexport { b } from './b';\nexport { a, all };",
    [exportAll]
  )
];

ruleTester.run('meaningful-barrel/meaningful-barrel', rule, { valid, invalid });
