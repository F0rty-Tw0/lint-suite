import { describe, expect, it } from 'vitest';

import {
  ENUM_RESTRICTION,
  NAMESPACE_RESTRICTION
} from '../common/restricted-syntax.const.ts';
import { fileUrlFlags, ruleAt } from '../test/utils/preset.spec.util.ts';
import { typescriptSafety } from './typescript-safety.ts';

const TYPED_RULES: string[] = [
  'local/no-call-in-condition',
  'local/no-unused-exports'
];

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

    it.each(TYPED_RULES)(
      'WHEN %s is read THEN it is absent because it needs type info',
      (rule) => {
        const entry = ruleAt(typescriptSafety, 'src/a.ts', rule);

        expect(entry).toBeUndefined();
      }
    );
  });

  describe('GIVEN an NGXS action file', () => {
    it.each(ACTION_SAMPLES)(
      'WHEN eslint-js/no-restricted-syntax is read for %s THEN only enums are banned',
      (file) => {
        const rule = 'eslint-js/no-restricted-syntax';
        const entry = ruleAt(typescriptSafety, file, rule);

        expect(entry).toStrictEqual(['error', ENUM_RESTRICTION]);
      }
    );
  });

  describe('GIVEN a plain TypeScript file', () => {
    it('WHEN eslint-js/no-restricted-syntax is read THEN enums and namespaces are banned', () => {
      const rule = 'eslint-js/no-restricted-syntax';
      const entry = ruleAt(typescriptSafety, 'src/a.ts', rule);

      expect(entry).toStrictEqual([
        'error',
        ENUM_RESTRICTION,
        NAMESPACE_RESTRICTION
      ]);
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
