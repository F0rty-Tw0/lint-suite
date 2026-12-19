import { describe, expect, it } from 'vitest';

import { ruleAt } from '../test/utils/preset.spec.util.ts';
import { typescriptTypeAware } from './typescript-type-aware.ts';

describe('FEATURE: typescriptTypeAware', () => {
  describe('GIVEN the config', () => {
    it('WHEN its options are read THEN type-aware mode is on', () => {
      const options = typescriptTypeAware.options;

      expect(options).toStrictEqual({ typeAware: true });
    });

    it('WHEN it is read THEN the default correctness set is off', () => {
      const categories = typescriptTypeAware.categories;

      expect(categories).toStrictEqual({ correctness: 'off' });
    });
  });

  describe('GIVEN a TypeScript file', () => {
    it('WHEN typescript/no-floating-promises is read THEN it carries ignoreVoid', () => {
      const rule = 'typescript/no-floating-promises';
      const entry = ruleAt(typescriptTypeAware, 'src/a.ts', rule);

      expect(entry).toStrictEqual(['error', { ignoreVoid: true }]);
    });

    it('WHEN typescript/no-misused-promises is read THEN it is a warning', () => {
      const rule = 'typescript/no-misused-promises';
      const entry = ruleAt(typescriptTypeAware, 'src/a.ts', rule);

      expect(entry).toBe('warn');
    });

    it('WHEN typescript/return-await is read THEN it is in-try-catch', () => {
      const rule = 'typescript/return-await';
      const entry = ruleAt(typescriptTypeAware, 'src/a.ts', rule);

      expect(entry).toStrictEqual(['error', 'in-try-catch']);
    });

    it('WHEN typescript/unbound-method is read THEN it ignores static methods', () => {
      const rule = 'typescript/unbound-method';
      const entry = ruleAt(typescriptTypeAware, 'src/a.ts', rule);

      expect(entry).toStrictEqual(['error', { ignoreStatic: true }]);
    });
  });

  describe('GIVEN a test file', () => {
    it.each(['src/a.spec.ts', 'src/a.test.ts', 'src/a.e2e.ts'])(
      'WHEN typescript/unbound-method is read for %s THEN it is off',
      (file) => {
        const rule = 'typescript/unbound-method';
        const entry = ruleAt(typescriptTypeAware, file, rule);

        expect(entry).toBe('off');
      }
    );

    it('WHEN typescript/no-base-to-string is read THEN it stays an error', () => {
      const rule = 'typescript/no-base-to-string';
      const entry = ruleAt(typescriptTypeAware, 'src/a.spec.ts', rule);

      expect(entry).toBe('error');
    });
  });

  describe('GIVEN the class instance rule', () => {
    const rule = 'typescript/no-unsafe-class-instance-assignment';

    it('WHEN it is read for a source file THEN it is an error', () => {
      const entry = ruleAt(typescriptTypeAware, 'src/a.ts', rule);

      expect(entry).toBe('error');
    });

    it.each(['src/a.spec.ts', 'src/a.test.ts', 'src/a.e2e.ts', 'src/a.stub.ts', 'src/a.mock.ts', 'src/a.spec.util.ts'])(
      'WHEN it is read for %s THEN it is off',
      (file) => {
        const entry = ruleAt(typescriptTypeAware, file, rule);

        expect(entry).toBe('off');
      }
    );
  });

  describe('GIVEN a JavaScript file', () => {
    it('WHEN typescript/await-thenable is read THEN it is absent', () => {
      const rule = 'typescript/await-thenable';
      const entry = ruleAt(typescriptTypeAware, 'src/a.js', rule);

      expect(entry).toBeUndefined();
    });
  });
});
