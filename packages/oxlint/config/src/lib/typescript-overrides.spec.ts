import { describe, expect, it } from 'vitest';

import { ruleAt } from '../test/utils/preset.spec.util.ts';
import { typescriptOverrides } from './typescript-overrides.ts';
import { typescript } from './typescript.ts';

const CALL_RESULT_NAME = 'local/call-result-name';
const NAMED_CALLBACK = 'local/named-callback';
const NO_INNER_FUNCTION = 'local/no-inner-function';

describe('FEATURE: typescriptOverrides', () => {
  describe('GIVEN a spec file', () => {
    it('WHEN eslint/no-empty-function is read THEN it is off', () => {
      const rule = 'eslint/no-empty-function';
      const entry = ruleAt(typescriptOverrides, 'src/a.spec.ts', rule);

      expect(entry).toBe('off');
    });
  });

  describe('GIVEN an action file', () => {
    it('WHEN typescript/parameter-properties is read THEN it is off', () => {
      const rule = 'typescript/parameter-properties';
      const entry = ruleAt(typescriptOverrides, 'src/a.action.ts', rule);

      expect(entry).toBe('off');
    });
  });

  describe('GIVEN a stub file', () => {
    it('WHEN typescript/no-inferrable-types is read THEN it is off', () => {
      const rule = 'typescript/no-inferrable-types';
      const entry = ruleAt(typescriptOverrides, 'src/a.stub.ts', rule);

      expect(entry).toBe('off');
    });
  });

  describe('GIVEN a file that is only used by tests or stories', () => {
    it.each(['src/a.spec.ts', 'src/a.stories.ts'])('WHEN type assertions are read for %s THEN nothing turns them off', (file) => {
      const rule = 'typescript/consistent-type-assertions';
      const entry = ruleAt(typescriptOverrides, file, rule);

      expect(entry).toBeUndefined();
    });
  });

  describe('GIVEN test code', () => {
    it.each(['src/order.spec.ts', 'src/test/utils/order.ts', 'apps/shop-e2e/login.ts'])(
      'WHEN named-callback is read for %s THEN it is off',
      (file) => {
        const entry = ruleAt(typescript, file, NAMED_CALLBACK);

        expect(entry).toBe('off');
      }
    );

    it.each([
      'src/order.spec.ts',
      'src/order.stories.ts',
      'src/order.stub.ts',
      'src/order.mock.ts',
      'src/order.bench.ts',
      'e2e/login.ts'
    ])('WHEN no-inner-function is read for %s THEN it is off', (file) => {
      const entry = ruleAt(typescript, file, NO_INNER_FUNCTION);

      expect(entry).toBe('off');
    });

    it.each([
      'src/order.spec.ts',
      'src/order.stories.ts',
      'src/order.stub.ts',
      'src/order.mock.ts',
      'src/order.bench.ts',
      'e2e/login.ts'
    ])('WHEN call-result-name is read for %s THEN it is off', (file) => {
      const entry = ruleAt(typescript, file, CALL_RESULT_NAME);

      expect(entry).toBe('off');
    });
  });

  describe('GIVEN a plain TypeScript file', () => {
    it.each(['src/order.ts', 'tools/build.ts'])('WHEN named-callback is read for %s THEN it is an error', (file) => {
      const entry = ruleAt(typescript, file, NAMED_CALLBACK);

      expect(entry).toBe('error');
    });

    it('WHEN call-result-name is read THEN it is an error', () => {
      const entry = ruleAt(typescript, 'src/order.ts', CALL_RESULT_NAME);

      expect(entry).toBe('error');
    });

    it('WHEN no-inner-function is read THEN it is an error', () => {
      const entry = ruleAt(typescript, 'src/order.ts', NO_INNER_FUNCTION);

      expect(entry).toBe('error');
    });

    it('WHEN typescript/no-namespace is read THEN nothing is overridden', () => {
      const rule = 'typescript/no-namespace';
      const entry = ruleAt(typescriptOverrides, 'src/a.ts', rule);

      expect(entry).toBeUndefined();
    });
  });
});
