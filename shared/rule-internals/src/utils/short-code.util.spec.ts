import { parseSource } from '@lint-suite/rule-test-support/utils/parsed-source.spec.util.ts';
import { assert, describe, expect, it } from 'vitest';

import { shortCode } from './short-code.util.ts';

const shortStatement = (code: string): string => {
  const { ast, sourceCode } = parseSource(code);
  const [statement] = ast.body;

  assert(statement, 'statement must exist');

  return shortCode(statement, sourceCode);
};

describe('FEATURE: code short enough for a message', () => {
  describe('GIVEN code on one line', () => {
    it('WHEN it has 80 characters THEN the code is returned', () => {
      const code = `${'a'.repeat(79)};`;

      const short = shortStatement(code);

      expect(short).toBe(code);
    });

    it('WHEN it has 81 characters THEN an ellipsis is returned', () => {
      const code = `${'a'.repeat(80)};`;

      const short = shortStatement(code);

      expect(short).toBe('…');
    });
  });

  describe('GIVEN code on two lines', () => {
    it('WHEN it has fewer than 80 characters THEN an ellipsis is returned', () => {
      const short = shortStatement('load(\n);');

      expect(short).toBe('…');
    });
  });
});
