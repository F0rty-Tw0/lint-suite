import { describe, expect, it } from 'vitest';

import { messages } from './bem-pattern.ts';
import type { RuleOptions } from './common/bem-pattern.type.ts';
import {
  lintStylesheet,
  reportedTexts
} from './test/utils/lint-stylesheet.spec.util.ts';

describe('FEATURE: bem-pattern custom properties', () => {
  describe('GIVEN default options', () => {
    it.each([
      '.table { --table-gap: 1px; }',
      ':host { --mdc-x: 1px; }',
      ':root { --sys-y: 1px; }',
      '.table { color: var(--other); }',
      '.table { --#{$x}: 1px; }',
      "@property --other { syntax: '*'; }"
    ])('WHEN the code is %s THEN nothing is reported', async (code) => {
      const texts = await reportedTexts(code);

      expect(texts).toStrictEqual([]);
    });

    it.each([
      ['.table { --gap: 1px; }', '--gap'],
      [':root { --gap: 1px; }', '--gap'],
      ['@keyframes a { from { --gap: 1px; } }', '--gap'],
      ['@mixin m { --gap: 1px; }', '--gap'],
      ['.table { --table: 1px; }', '--table']
    ])('WHEN the code is %s THEN %s is reported', async (code, name) => {
      const texts = await reportedTexts(code);

      expect(texts).toStrictEqual([
        messages.rejectedProperty(name, ['--table-'])
      ]);
    });

    it('WHEN the declaration is below its selector THEN the problem is at the declaration', async () => {
      const code = '.table {\n  --gap: 1px;\n}';

      const result = await lintStylesheet({ code, settings: true });

      const problem: unknown = expect.objectContaining({ line: 2, column: 3 });

      expect(result.warnings).toStrictEqual([problem]);
    });
  });

  describe('GIVEN a prefix', () => {
    const options: RuleOptions = { prefixes: ['sng'] };

    it('WHEN names start with or without the prefix THEN nothing is reported', async () => {
      const code = '.table { --sng-table-gap: 1px; --table-gap: 1px; }';

      const texts = await reportedTexts(code, options);

      expect(texts).toStrictEqual([]);
    });

    it('WHEN a name has neither start THEN the message lists both', async () => {
      const texts = await reportedTexts('.table { --gap: 1px; }', options);

      const starts = ['--table-', '--sng-table-'];

      expect(texts).toStrictEqual([messages.rejectedProperty('--gap', starts)]);
    });
  });

  describe('GIVEN ignoreCustomProperties', () => {
    it('WHEN a name matches only the replaced default THEN it is reported', async () => {
      const code = '.table { --x1: 1px; --mdc-x: 1px; }';

      const texts = await reportedTexts(code, {
        ignoreCustomProperties: ['^--x']
      });

      expect(texts).toStrictEqual([
        messages.rejectedProperty('--mdc-x', ['--table-'])
      ]);
    });
  });
});
