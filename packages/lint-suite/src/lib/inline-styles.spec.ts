import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import stylelintApi from 'stylelint';
import type { LinterOptions } from 'stylelint';
import { describe, expect, it } from 'vitest';

import { stylelint } from '../stylelint.ts';
import {
  componentSource,
  positionsOf
} from './test/utils/lint-inline-styles.spec.util.ts';

const FIXTURES = join(import.meta.dirname, 'test/fixtures/inline-styles');
const BYTE_ORDER_MARK = '\uFEFF';
const BROKEN_SOURCE_MAP =
  '/*# sourceMappingURL=data:application/json;base64,eA== */';
const HEX_LENGTH = { 'color-hex-length': 'short' };
const HEX_ON_LINE = "styles: '.a { color: #ffffff; }' })";
const HEX_LENGTH_AND_SOURCE = { ...HEX_LENGTH, 'no-empty-source': true };

const presetProblems = async (
  fileName: string,
  code: string,
  firstLine: number
): Promise<string[]> => {
  const codeFilename = join(FIXTURES, fileName);
  const options: LinterOptions = { code, codeFilename, config: stylelint };
  const { results } = await stylelintApi.lint(options);
  const [first] = results;

  assert.ok(first);

  return first.warnings.map(({ rule, line, column, text }) => {
    return `${line - firstLine}:${column} ${rule} ${text}`;
  });
};

describe('FEATURE: inline styles syntax', () => {
  describe('GIVEN a component with a problem in its styles', () => {
    it('WHEN the template literal spans lines THEN the position is the one in the file', async () => {
      const code = componentSource(
        '`\n    .a {\n      color: #ffffff;\n    }\n  `'
      );

      const positions = await positionsOf(code, HEX_LENGTH);

      expect(positions).toStrictEqual(['color-hex-length 5:14']);
    });

    it('WHEN the file uses CRLF THEN the position is the same', async () => {
      const code = componentSource(
        '`\n    .a {\n      color: #ffffff;\n    }\n  `'
      );
      const crlfCode = code.replaceAll('\n', '\r\n');

      const positions = await positionsOf(crlfCode, HEX_LENGTH);

      expect(positions).toStrictEqual(['color-hex-length 5:14']);
    });

    it('WHEN the file starts with a byte order mark THEN the column ignores it', async () => {
      const code =
        "@Component({ styles: '.a { color: #ffffff; }' }) class A {}";

      const positions = await positionsOf(
        `${BYTE_ORDER_MARK}${code}`,
        HEX_LENGTH
      );

      expect(positions).toStrictEqual(['color-hex-length 1:35']);
    });

    it.each([
      [`@Component({ template: '\u{1F680}', ${HEX_ON_LINE}`, '1:51'],
      [`@Component({ template: '\u{1F680}',\n${HEX_ON_LINE}`, '2:22']
    ])(
      'WHEN an emoji is before it in %j THEN the position is the one in the file',
      async (code, position) => {
        const positions = await positionsOf(`${code} class A {}`, HEX_LENGTH);

        expect(positions).toStrictEqual([`color-hex-length ${position}`]);
      }
    );

    it('WHEN an emoji is in the array element before it THEN the position is the one in the file', async () => {
      const code = componentSource(
        "['.a { content: \"\u{1F680}\"; }', '.b { color: #ffffff; }']"
      );

      const positions = await positionsOf(code, HEX_LENGTH);

      expect(positions).toStrictEqual(['color-hex-length 3:50']);
    });

    it('WHEN it is in the second array element THEN only that element is reported', async () => {
      const code = componentSource(
        "['.a { color: #fff; }', '.b { color: #ffffff; }']"
      );

      const positions = await positionsOf(code, HEX_LENGTH);

      expect(positions).toStrictEqual(['color-hex-length 3:48']);
    });

    it('WHEN the line before disables the rule THEN only the next line is silent', async () => {
      const comment = '/* stylelint-disable-next-line color-hex-length */';
      const rule = '.a { color: #ffffff; }';
      const code = componentSource(`\`\n${comment}\n${rule}\n${rule}\n\``);

      const positions = await positionsOf(code, HEX_LENGTH);

      expect(positions).toStrictEqual(['color-hex-length 6:13']);
    });
  });

  describe('GIVEN two components', () => {
    it('WHEN each has a problem THEN each is reported at its own line', async () => {
      const first = componentSource('`.a { color: #ffffff; }`', 'First');
      const second = componentSource('`.b { color: #000000; }`', 'Second');

      const positions = await positionsOf(`${first}${second}`, HEX_LENGTH);

      expect(positions).toStrictEqual([
        'color-hex-length 3:24',
        'color-hex-length 8:24'
      ]);
    });
  });

  describe('GIVEN styles that cannot be checked', () => {
    it.each([
      "''",
      "'   '",
      '`\n  `',
      String.raw`'.a {\n color: #ffffff; }'`,
      '`.a { color: ${red}; background: #ffffff; }`',
      "'.a { color: #ffffff;"
    ])('WHEN styles is %j THEN nothing is reported', async (styles) => {
      const code = componentSource(styles);

      const positions = await positionsOf(code, HEX_LENGTH_AND_SOURCE);

      expect(positions).toStrictEqual([]);
    });

    it('WHEN the file has no component THEN nothing is reported', async () => {
      const code = "export const color = '#ffffff';\n";

      const positions = await positionsOf(code, HEX_LENGTH_AND_SOURCE);

      expect(positions).toStrictEqual([]);
    });
  });

  describe('GIVEN a source map comment that cannot be decoded', () => {
    it('WHEN it is in other code of the file THEN the styles are still checked', async () => {
      const component = componentSource("'.a { color: #ffffff; }'");
      const code = `const map = '${BROKEN_SOURCE_MAP}';\n${component}`;

      const positions = await positionsOf(code, HEX_LENGTH);

      expect(positions).toStrictEqual(['color-hex-length 4:24']);
    });

    it('WHEN it is in the styles THEN they are still checked', async () => {
      const code = componentSource(
        `'.a { color: #ffffff; } ${BROKEN_SOURCE_MAP}'`
      );

      const positions = await positionsOf(code, HEX_LENGTH);

      expect(positions).toStrictEqual(['color-hex-length 3:24']);
    });
  });

  describe('GIVEN a template literal with a backslash', () => {
    it.each([
      String.raw`content: "\\"Hello World\\"";`,
      String.raw`content: '\\'';`,
      String.raw`content: '\n';`,
      String.raw`content: '\u201C';`,
      String.raw`content: '\\\\';`,
      String.raw`content: '\\\$';`,
      String.raw`content: '\\201C \\"';`
    ])('WHEN it holds %s THEN nothing is reported', async (content) => {
      const code = componentSource(`\`.a { ${content} color: #ffffff; }\``);

      const positions = await positionsOf(code, HEX_LENGTH);

      expect(positions).toStrictEqual([]);
    });

    it.each([
      String.raw`content: '\\201C';`,
      String.raw`content: '\\f101\\F102';`,
      "content: '\\`';",
      "content: '\\${x}';"
    ])('WHEN it holds %s THEN it is checked', async (content) => {
      const code = componentSource(`\`.a { ${content} color: #ffffff; }\``);

      const positions = await positionsOf(code, HEX_LENGTH);

      expect(positions).toHaveLength(1);
    });
  });

  describe('GIVEN an unclosed block in the first of two literals', () => {
    it('WHEN the file is linted THEN one syntax error is reported there', async () => {
      const code = componentSource(
        '[`.a { color: #ffffff;`, `.b { color: #ffffff;`]'
      );

      const positions = await positionsOf(code, HEX_LENGTH);

      expect(positions).toStrictEqual(['CssSyntaxError 3:13']);
    });
  });

  describe('GIVEN the same styles in a stylesheet and in a component', () => {
    it('WHEN the preset rules run THEN both give the same problems', async () => {
      const fixture = join(FIXTURES, 'sample.component.scss');
      const sample = `\n${readFileSync(fixture, 'utf8')}`;
      const component = componentSource(`\`${sample}\``);

      const expected = await presetProblems('sample.component.scss', sample, 1);
      const actual = await presetProblems('sample.component.ts', component, 3);

      expect(actual).toStrictEqual(expected);
      expect(expected.length).toBeGreaterThanOrEqual(20);
    });
  });
});
