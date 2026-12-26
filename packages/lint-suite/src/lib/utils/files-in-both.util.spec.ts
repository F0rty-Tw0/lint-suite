import { describe, expect, it } from 'vitest';

import { filesInBoth } from './files-in-both.util.ts';

describe('FEATURE: files in two lists of patterns', () => {
  describe('GIVEN two patterns and two folders', () => {
    it('WHEN they are joined THEN each pattern stands with each folder', () => {
      const files = filesInBoth(['*.ts', '*.js'], ['a/**', 'b/**']);

      expect(files).toStrictEqual([
        ['*.ts', 'a/**'],
        ['*.ts', 'b/**'],
        ['*.js', 'a/**'],
        ['*.js', 'b/**']
      ]);
    });
  });
});
