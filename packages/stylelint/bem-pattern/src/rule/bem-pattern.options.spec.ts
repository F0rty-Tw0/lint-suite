import type { LintResult } from 'stylelint';
import { describe, expect, it } from 'vitest';

import { messages, ruleName } from './bem-pattern.ts';
import {
  lintStylesheet,
  textsOf
} from './test/utils/lint-stylesheet.spec.util.ts';

const CODE = '.card { color: red; }';
const INVALID_NAME_FILE = 'foo_bar.component.scss';

const lint = async (
  settings: unknown,
  file: string | null
): Promise<LintResult> => {
  return lintStylesheet({ code: CODE, settings, file });
};

describe('FEATURE: bem-pattern options', () => {
  describe('GIVEN valid settings', () => {
    it.each([
      [true],
      [[true, { prefixes: ['sng', 'my-lib'] }]],
      [[true, {}]],
      [[true, { severity: 'warning' }]]
    ])('WHEN they are %j THEN no option is invalid', async (settings) => {
      const result = await lint(settings, INVALID_NAME_FILE);

      expect(result.invalidOptionWarnings).toStrictEqual([]);
    });
  });

  describe('GIVEN an option set to undefined', () => {
    it.each([
      'prefixes',
      'include',
      'exclude',
      'ignoreClassPatterns',
      'ignoreCustomProperties'
    ])('WHEN it is %s THEN its default applies', async (name) => {
      const settings = [true, { [name]: undefined }];
      const code = '.table.is-open { --mdc-x: 1px; } .card { --gap: 1px; }';

      const result = await lintStylesheet({ code, settings });

      expect(result.invalidOptionWarnings).toStrictEqual([]);
      expect(textsOf(result)).toStrictEqual([
        messages.rejectedSelector('.card', 'table'),
        messages.rejectedProperty('--gap', ['--table-'])
      ]);
    });
  });

  describe('GIVEN invalid settings', () => {
    it.each([
      [[true, { prefixes: ['sng-'] }]],
      [[true, { prefixes: 'sng' }]],
      [[true, 'sng']],
      [[true, { ignoreClassPatterns: ['('] }]],
      [[true, { ignoreCustomProperties: ['['] }]],
      [[true, { include: [1] }]],
      [[true, { include: [undefined] }]],
      [[true, { unknown: true }]]
    ])(
      'WHEN they are %j THEN the option is invalid and nothing is checked',
      async (settings) => {
        const result = await lint(settings, INVALID_NAME_FILE);

        expect(result.invalidOptionWarnings).not.toStrictEqual([]);
        expect(result.warnings).toStrictEqual([]);
      }
    );
  });

  describe('GIVEN a component file whose name is not a BEM block', () => {
    it('WHEN it is linted THEN only the file name is reported', async () => {
      const result = await lint(true, INVALID_NAME_FILE);

      expect(textsOf(result)).toStrictEqual([
        `Unexpected file name "foo_bar" for a BEM block (${ruleName})`
      ]);
    });

    it('WHEN exclude matches it THEN nothing is reported', async () => {
      const settings = [true, { exclude: ['**/foo_bar.*'] }];

      const result = await lint(settings, INVALID_NAME_FILE);

      expect(result.warnings).toStrictEqual([]);
    });
  });

  describe('GIVEN a component file whose name is a BEM block', () => {
    it('WHEN it is linted THEN the file name is not reported', async () => {
      const result = await lint(true, 'card.component.scss');

      expect(result.warnings).toStrictEqual([]);
    });
  });

  describe('GIVEN code without a file name', () => {
    it('WHEN it is linted THEN nothing is reported', async () => {
      const result = await lint(true, null);

      expect(result.warnings).toStrictEqual([]);
    });
  });

  describe('GIVEN a rejected custom property', () => {
    it('WHEN one start is accepted THEN the message names it', () => {
      const message = messages.rejectedProperty('--gap', ['--table-']);

      expect(message).toBe(
        `Unexpected custom property "--gap", expected it to start with "--table-" (${ruleName})`
      );
    });

    it('WHEN two starts are accepted THEN the message names both', () => {
      const starts = ['--table-', '--sng-table-'];

      const message = messages.rejectedProperty('--gap', starts);

      expect(message).toBe(
        `Unexpected custom property "--gap", expected it to start with "--table-" or "--sng-table-" (${ruleName})`
      );
    });
  });

  describe('GIVEN a rejected selector', () => {
    it('WHEN it is reported THEN the message names compound and block', () => {
      const message = messages.rejectedSelector('.card', 'table');

      expect(message).toBe(
        `Unexpected selector ".card" in block "table" (${ruleName})`
      );
    });
  });
});
