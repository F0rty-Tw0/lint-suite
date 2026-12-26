import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { projectRuleTester } from '@lint-suite/rule-test-support/utils/project-rule-tester.spec.util.ts';
import type { RuleTester } from 'eslint';
import { afterAll, describe, expect, it, onTestFinished, vi } from 'vitest';

import { isPackageEntryPoint } from './package-entry-points.ts';
import { exportError, invalidCase, moduleError, rule, ruleName, validCase } from './test/utils/rule-under-test.spec.util.ts';

// Nx reads every package.json in the repository as a project, so these files are written to a temp folder.
const FILES = {
  'package.json': `{
  "exports": {
    ".": { "development": "./src/api.ts", "default": ["./api.js"] },
    "./utils/*.ts": "./src/utils/*.ts",
    "./books": "./dist/books/index.js",
    "./internal/*": null
  }
}`,
  'tsconfig.json':
    '{ "compilerOptions": { "module": "ESNext", "moduleResolution": "Bundler", "noEmit": true, "types": [], "paths": { "@shop/payments": ["./src/payments/index.ts"], "@shop/pages/*": ["./src/pages/*/index.ts"] } }, "include": ["src"] }',
  'src/api.ts': "export { published } from './origin';\n\nexport const api = 1;\n",
  'src/origin.ts': 'export const published = 1;\n\nexport const originDead = 2;\n',
  'src/utils/shared.ts': 'export const shared = 1;\n',
  'src/utils/nested/deep.ts': 'export const deep = 1;\n',
  'src/unlisted.ts': 'export const unlisted = 1;\n',
  'src/books/index.ts': "export { title } from './title';\n",
  'src/books/title.ts': 'export const title = 1;\n',
  'src/orders/index.ts': "export { total } from './total';\n\nexport { tax } from './tax';\n",
  'src/orders/total.ts': 'export const total = 1;\n',
  'src/orders/tax.ts': 'export const tax = 1;\n',
  'src/shipping/index.ts': "export { route } from './route';\n",
  'src/shipping/route.ts': 'export const route = 1;\n',
  'src/users/project.json': '{ "tags": [] }',
  'src/users/index.ts': "export { user } from './user';\n",
  'src/users/user.ts': 'export const user = 1;\n',
  'src/payments/index.ts': "export { payment } from './payment';\n",
  'src/payments/payment.ts': 'export const payment = 1;\n',
  'src/pages/cart/index.ts': "export { cart } from './cart';\n",
  'src/pages/cart/cart.ts': 'export const cart = 1;\n',
  'src/orders/test/stubs/index.ts': "export { orderStub } from './order.stub';\n",
  'src/orders/test/stubs/order.stub.ts': 'export const orderStub = 1;\n',
  'src/orders/test/render.ts': 'export const render = 1;\n',
  'src/main.ts': "import { total } from './orders';\n\nconsole.log(total);\n"
};

const temporary = mkdtempSync(join(tmpdir(), 'lint-suite-package-exports-'));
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
  validCase('accepts a file package.json exports under a condition', directory, 'src/api.ts'),
  validCase('accepts a file a package.json exports wildcard matches', directory, 'src/utils/shared.ts'),
  validCase('accepts a nested file a package.json exports wildcard matches', directory, 'src/utils/nested/deep.ts'),
  validCase('accepts a barrel package.json exports as a built file', directory, 'src/books/index.ts'),
  validCase('accepts the origin of a name such a barrel re-exports', directory, 'src/books/title.ts'),
  validCase('accepts the barrel in the root folder of a project', directory, 'src/users/index.ts'),
  validCase('accepts a barrel a tsconfig alias names', directory, 'src/payments/index.ts'),
  validCase('accepts the origin of a name an aliased barrel re-exports', directory, 'src/payments/payment.ts'),
  validCase('accepts a barrel a tsconfig alias with a wildcard matches', directory, 'src/pages/cart/index.ts'),
  validCase('accepts the origin of a name such a barrel re-exports', directory, 'src/pages/cart/cart.ts'),
  validCase('accepts a barrel of stubs, which only specs import', directory, 'src/orders/test/stubs/index.ts'),
  validCase('accepts a helper below test/, which only specs import', directory, 'src/orders/test/render.ts'),
  validCase('accepts the origin of a name an app imports from an inner barrel', directory, 'src/orders/total.ts')
];

const invalid: RuleTester.InvalidTestCase[] = [
  invalidCase('reports a file package.json does not export', directory, 'src/unlisted.ts', [moduleError]),
  invalidCase('accepts a name an exported file re-exports and reports the rest', directory, 'src/origin.ts', [
    exportError('originDead')
  ]),
  invalidCase('reports an inner barrel nobody imports', directory, 'src/shipping/index.ts', [moduleError]),
  invalidCase('reports the origin behind an inner barrel nobody imports', directory, 'src/shipping/route.ts', [exportError('route')]),
  invalidCase('reports a name of an inner barrel nobody imports', directory, 'src/orders/index.ts', [exportError('tax')]),
  invalidCase('reports the origin of a name nobody imports from an inner barrel', directory, 'src/orders/tax.ts', [exportError('tax')])
];

projectRuleTester(directory).run(ruleName, rule, { valid, invalid });

describe('FEATURE: package.json entry points', () => {
  describe('GIVEN a package.json whose exports change', () => {
    it('WHEN 10 seconds have passed THEN the new exports are used', () => {
      const root = join(directory, 'changing');
      const manifest = join(root, 'package.json');
      const file = join(root, 'a.ts');

      vi.useFakeTimers();
      onTestFinished(() => {
        vi.useRealTimers();
      });
      mkdirSync(root);
      writeFileSync(manifest, '{ "exports": "./b.ts" }');

      const before = isPackageEntryPoint(file);

      writeFileSync(manifest, '{ "exports": "./a.ts" }');
      vi.advanceTimersByTime(10_001);

      const after = isPackageEntryPoint(file);

      expect([before, after]).toStrictEqual([false, true]);
    });
  });

  describe('GIVEN a package.json that is not valid JSON', () => {
    it('WHEN a file beside it is checked THEN it is no entry point', () => {
      const root = join(directory, 'malformed');

      mkdirSync(root);
      writeFileSync(join(root, 'package.json'), '{ "exports": ');

      const isEntryPoint = isPackageEntryPoint(join(root, 'a.ts'));

      expect(isEntryPoint).toBe(false);
    });
  });
});
