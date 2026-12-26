import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { projectRuleTester } from '@lint-suite/rule-test-support/utils/project-rule-tester.spec.util.ts';
import type { RuleTester } from 'eslint';
import { afterAll } from 'vitest';

import { exportError, invalidCase, moduleError, rule, ruleName, validCase } from './test/utils/rule-under-test.spec.util.ts';

const SOLUTION = '{ "files": [], "references": [{ "path": "./tsconfig.lib.json" }, { "path": "./tsconfig.spec.json" }] }';
const COMPILER_OPTIONS = '"composite": true, "module": "ESNext", "moduleResolution": "Bundler", "types": []';
const LIB = `{ "compilerOptions": { ${COMPILER_OPTIONS} }, "include": ["src"], "exclude": ["**/*.spec.ts", "**/test/**"] }`;
const SPEC = `{ "compilerOptions": { ${COMPILER_OPTIONS} }, "include": ["src/**/*.spec.ts"] }`;

const FILES = {
  'orders/tsconfig.json': SOLUTION,
  'orders/tsconfig.lib.json': LIB,
  'orders/tsconfig.spec.json': SPEC,
  'orders/src/main.ts': "import { taxRate } from './tax';\n\nconsole.log(taxRate);\n",
  'orders/src/tax.ts': 'export const taxRate = 1;\n\nexport const taxOf = 2;\n\nexport const taxDead = 3;\n',
  'orders/src/tax.spec.ts': "import { taxOf } from './tax';\nimport { ORDER_STUB } from './test/stubs';\n\ntaxOf(ORDER_STUB);\n",
  'orders/src/test/stubs/index.ts': "export { ORDER_STUB } from './order.stub';\n",
  'orders/src/test/stubs/order.stub.ts': "import { round } from '../../round';\n\nexport const ORDER_STUB = round(1);\n",
  'orders/src/round.ts': 'export const round = 1;\n',
  'orders/src/dead.ts': 'export const dead = 1;\n',
  'books/tsconfig.json': '{ "files": [], "references": [{ "path": "./tsconfig.lib.json" }] }',
  'books/tsconfig.lib.json': LIB,
  'books/src/title.ts': 'export const title = 1;\n',
  'books/src/title.spec.ts': "import { title } from './title';\n\nconsole.log(title);\n",
  'users/tsconfig.json': '{ "files": [], "references": [{ "path": "./tsconfig.lib.json" }] }',
  'users/tsconfig.lib.json': LIB,
  'users/tsconfig.spec.json': '{ "include": [',
  'users/src/user.ts': 'export const user = 1;\n'
};

// Nx reads every tsconfig in the repository as a project, so these files are written to a temp folder.
const temporary = mkdtempSync(join(tmpdir(), 'lint-suite-spec-edges-'));
const directory = realpathSync(temporary);

for (const [path, text] of Object.entries(FILES)) {
  const file = join(directory, path);

  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
}

afterAll(() => {
  rmSync(directory, { force: true, recursive: true });
});

const valid: RuleTester.ValidTestCase[] = [
  validCase('accepts an export that only a stub of the spec project imports', directory, 'orders/src/round.ts')
];

const invalid: RuleTester.InvalidTestCase[] = [
  invalidCase('accepts an export that only a spec imports and reports the rest', directory, 'orders/src/tax.ts', [
    exportError('taxDead')
  ]),
  invalidCase('reports a module that no spec imports either', directory, 'orders/src/dead.ts', [moduleError]),
  invalidCase('reports an export of a project without a tsconfig.spec.json', directory, 'books/src/title.ts', [moduleError]),
  invalidCase('reports an export beside a tsconfig.spec.json that cannot be read', directory, 'users/src/user.ts', [moduleError])
];

projectRuleTester(directory).run(ruleName, rule, { valid, invalid });
