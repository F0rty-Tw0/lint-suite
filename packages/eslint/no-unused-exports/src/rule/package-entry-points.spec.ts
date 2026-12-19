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
    "./internal/*": null
  }
}`,
  'tsconfig.json':
    '{ "compilerOptions": { "module": "ESNext", "moduleResolution": "Bundler", "noEmit": true, "types": [] }, "include": ["src"] }',
  'src/api.ts': "export { published } from './origin';\n\nexport const api = 1;\n",
  'src/origin.ts': 'export const published = 1;\n\nexport const originDead = 2;\n',
  'src/utils/shared.ts': 'export const shared = 1;\n',
  'src/utils/nested/deep.ts': 'export const deep = 1;\n',
  'src/unlisted.ts': 'export const unlisted = 1;\n'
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
  validCase('accepts a nested file a package.json exports wildcard matches', directory, 'src/utils/nested/deep.ts')
];

const invalid: RuleTester.InvalidTestCase[] = [
  invalidCase('reports a file package.json does not export', directory, 'src/unlisted.ts', [moduleError]),
  invalidCase('accepts a name an exported file re-exports and reports the rest', directory, 'src/origin.ts', [
    exportError('originDead')
  ])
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
