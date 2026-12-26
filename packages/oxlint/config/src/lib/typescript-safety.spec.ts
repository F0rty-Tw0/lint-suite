import { ACTION_RESTRICTIONS, TYPESCRIPT_RESTRICTIONS } from '@lint-suite/rule-internals/common/restricted-syntax.const.ts';
import { describe, expect, it } from 'vitest';

import { fileUrlFlags, ruleAt } from '../test/utils/preset.spec.util.ts';
import { typescriptSafety } from './typescript-safety.ts';

const TYPED_RULES: string[] = ['local/no-call-in-condition', 'local/no-unused-exports'];

const ACTION_SAMPLES: string[] = ['src/todo.action.ts', 'src/todo.actions.ts'];

describe('FEATURE: typescriptSafety', () => {
  describe('GIVEN a TypeScript file', () => {
    it('WHEN local/one-line-guard is read THEN it carries the line length', () => {
      const rule = 'local/one-line-guard';
      const entry = ruleAt(typescriptSafety, 'src/a.ts', rule);

      expect(entry).toStrictEqual(['error', { maxLineLength: 135 }]);
    });

    it('WHEN typescript/no-explicit-any is read THEN it is an error', () => {
      const rule = 'typescript/no-explicit-any';
      const entry = ruleAt(typescriptSafety, 'src/a.ts', rule);

      expect(entry).toBe('error');
    });

    it.each(TYPED_RULES)('WHEN %s is read THEN it is absent because it needs type info', (rule) => {
      const entry = ruleAt(typescriptSafety, 'src/a.ts', rule);

      expect(entry).toBeUndefined();
    });
  });

  describe('GIVEN an NGXS action file', () => {
    it.each(ACTION_SAMPLES)('WHEN eslint-js/no-restricted-syntax is read for %s THEN namespaces are allowed', (file) => {
      const rule = 'eslint-js/no-restricted-syntax';
      const entry = ruleAt(typescriptSafety, file, rule);

      expect(entry).toStrictEqual(['error', ...ACTION_RESTRICTIONS]);
    });
  });

  describe('GIVEN a plain TypeScript file', () => {
    it('WHEN eslint-js/no-restricted-syntax is read THEN the full list is banned', () => {
      const rule = 'eslint-js/no-restricted-syntax';
      const entry = ruleAt(typescriptSafety, 'src/a.ts', rule);

      expect(entry).toStrictEqual(['error', ...TYPESCRIPT_RESTRICTIONS]);
    });
  });

  describe('GIVEN a JavaScript file', () => {
    it('WHEN local/one-line-guard is read THEN it is absent', () => {
      const rule = 'local/one-line-guard';
      const entry = ruleAt(typescriptSafety, 'src/a.js', rule);

      expect(entry).toBeUndefined();
    });
  });

  describe('GIVEN the config', () => {
    it('WHEN its JS plugin specifiers are read THEN local and eslint-js are file URLs', () => {
      const flags = fileUrlFlags(typescriptSafety);

      expect(flags).toStrictEqual([true, true]);
    });
  });
});
