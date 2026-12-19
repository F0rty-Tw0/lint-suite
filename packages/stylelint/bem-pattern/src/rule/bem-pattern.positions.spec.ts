import { describe, expect, it } from 'vitest';

import { ruleName } from './bem-pattern.ts';
import {
  lintStylesheet,
  reportedTexts
} from './test/utils/lint-stylesheet.spec.util.ts';

const rangesOf = async (selector: string): Promise<string[]> => {
  const code = `${selector} { color: red; }`;
  const result = await lintStylesheet({ code, settings: true });

  return result.warnings.map(({ line, column, endLine, endColumn }) => {
    return `${line}:${column}-${endLine}:${endColumn}`;
  });
};

describe('FEATURE: bem-pattern selector positions', () => {
  describe('GIVEN a failing part that is written in the selector', () => {
    it.each([
      ['.card', '1:1-1:6'],
      ['.table a', '1:8-1:9'],
      ['.table .card:hover', '1:8-1:13'],
      ['.table .card:hover.x', '1:8-1:21'],
      ['.table__row.card-x, .card', '1:1-1:19', '1:21-1:26'],
      ['.table:not(.card) .card', '1:19-1:24'],
      ['.table ::ng-deep .card, .card', '1:25-1:30'],
      ['.table svg|a', '1:8-1:13'],
      ["[title='a // b']", '1:1-1:17'],
      ['.table > .h\\:i', '1:10-1:15']
    ])('WHEN the selector is %s THEN it is at %s', async (selector, ...at) => {
      const ranges = await rangesOf(selector);

      expect(ranges).toStrictEqual(at);
    });

    it.each([
      ['.table,\n.table .card,\n.table__row', '2:8-2:13'],
      ['.table {} /* .card */\n\n.table,\n  .card', '4:3-4:8'],
      ['.table,\r\n.card', '2:1-2:6']
    ])('WHEN the list is %j THEN it is at %s', async (selector, at) => {
      const ranges = await rangesOf(selector);

      expect(ranges).toStrictEqual([at]);
    });

    it.each([
      ['.table /* .card */ .card', '1:20-1:25'],
      ['.table.x/* .y */.card, a', '1:1-1:22', '1:24-1:25'],
      ["/* it's */ .table, /* 'a' */ a", '1:30-1:31'],
      [".table, // don't .card\n.card", '2:1-2:6'],
      ['.table, // \u{1F680}\n.card', '2:1-2:6'],
      ['.table, /* a // b */ .card', '1:22-1:27']
    ])('WHEN a comment is in %j THEN it is at %s', async (selector, ...at) => {
      const ranges = await rangesOf(selector);

      expect(ranges).toStrictEqual(at);
    });

    it.each([
      ['.table:nth-child(#{$n}) .card', '1:25-1:30'],
      ['.table__#{$a-long-variable-name} .card', '1:34-1:39'],
      ['.table:not(.card):is(#{$a-long-variable-name}) .card', '1:48-1:53'],
      [".table[title='#{$a}'] .card", '1:23-1:28'],
      ['.card:nth-child(#{$n})', '1:1-1:6']
    ])(
      'WHEN the selector %s is interpolated THEN it is at %s',
      async (selector, at) => {
        const ranges = await rangesOf(selector);

        expect(ranges).toStrictEqual([at]);
      }
    );

    it('WHEN the rule is nested THEN it is at the nested selector', async () => {
      const ranges = await rangesOf('.table {\n  &__row,\n  & a {} }\n.table');

      expect(ranges).toStrictEqual(['3:5-3:6']);
    });
  });

  describe('GIVEN a failing part that the parser writes differently', () => {
    it('WHEN it is reported THEN the problem starts at the rule', async () => {
      const ranges = await rangesOf('.table {}\n.a|b');

      expect(ranges).toStrictEqual(['2:1-2:5']);
    });
  });

  describe('GIVEN a failing part that only nesting gives', () => {
    it('WHEN it is reported THEN the problem starts at the nested rule', async () => {
      const code = '.table {\n  &-row {\n    color: red;\n  }\n}';

      const result = await lintStylesheet({ code, settings: true });

      const problem: unknown = expect.objectContaining({ line: 2, column: 3 });

      expect(result.warnings).toStrictEqual([problem]);
    });

    it('WHEN a longer name follows inside the rule THEN the problem stays at the nested rule', async () => {
      const ranges = await rangesOf(
        '.table {\n  &-row {\n    > .table-rows {} } }\n.table'
      );

      expect(ranges).toStrictEqual(['2:3-2:8', '3:7-3:18']);
    });
  });

  describe('GIVEN a comment that disables the rule', () => {
    it('WHEN it is on the line before THEN nothing is reported', async () => {
      const texts = await reportedTexts(
        `.table {}\n/* stylelint-disable-next-line ${ruleName} */\n.card {}`
      );

      expect(texts).toStrictEqual([]);
    });

    it('WHEN it is on the second line of a list, with the part THEN nothing is reported', async () => {
      const texts = await reportedTexts(
        `.table__row,\n.table a { /* stylelint-disable-line ${ruleName} */ }`
      );

      expect(texts).toStrictEqual([]);
    });
  });
});
