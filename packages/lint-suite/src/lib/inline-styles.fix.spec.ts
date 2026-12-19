import assert from 'node:assert/strict';

import postcss from 'postcss';
import stylelintApi from 'stylelint';
import { describe, expect, it } from 'vitest';

import { inlineStylesSyntax } from './inline-styles.ts';
import type { LintRules } from './test/common/inline-styles.type.ts';
import {
  componentSource,
  inlineStylesOptions
} from './test/utils/lint-inline-styles.spec.util.ts';

const BYTE_ORDER_MARK = '\uFEFF';
const HEX_LENGTH = { 'color-hex-length': 'short' };
const KEYWORD_CASE = { 'value-keyword-case': 'lower' };
const URL_QUOTES = { 'function-url-quotes': 'always' };
const RULE_EMPTY_LINE = { 'rule-empty-line-before': 'always' };

const fixedCode = async (
  code: string,
  rules: LintRules
): Promise<string | undefined> => {
  const options = inlineStylesOptions(code, rules);
  const result = await stylelintApi.lint({ ...options, fix: true });

  return result.code;
};

const quickFixedCode = async (
  code: string,
  rules: LintRules
): Promise<string> => {
  const options = inlineStylesOptions(code, rules);
  const { results } = await stylelintApi.lint({
    ...options,
    computeEditInfo: true
  });
  const [first] = results.flatMap(({ warnings }) => warnings);

  assert.ok(first?.fix);

  const { range, text } = first.fix;

  return `${code.slice(0, range[0])}${text}${code.slice(range[1])}`;
};

describe('FEATURE: inline styles written back', () => {
  describe('GIVEN a fixable problem', () => {
    it('WHEN it is in a template literal THEN only that value changes', async () => {
      const code = componentSource(
        '`\n    .a {\n      color: #ffffff;\n    }\n  `'
      );

      const fixed = await fixedCode(code, HEX_LENGTH);

      expect(fixed).toBe(code.replace('#ffffff', '#fff'));
    });

    it.each([
      String.raw`content: '\\201C';`,
      "content: '\\`';",
      "content: '\\${x}';"
    ])('WHEN the literal holds %s THEN the escape stays', async (content) => {
      const code = componentSource(`\`.a { ${content} color: #ffffff; }\``);

      const fixed = await fixedCode(code, HEX_LENGTH);

      expect(fixed).toBe(code.replace('#ffffff', '#fff'));
    });

    it('WHEN it is in the second array element THEN the first is unchanged', async () => {
      const code = componentSource(
        "['.a  { color: red }', '.b { color: #ffffff; }']"
      );

      const fixed = await fixedCode(code, HEX_LENGTH);

      expect(fixed).toBe(code.replace('#ffffff', '#fff'));
    });

    it('WHEN two components have one THEN both are fixed in place', async () => {
      const first = componentSource('`.a { color: #ffffff; }`', 'First');
      const second = componentSource('`.b { color: #ffffff; }`', 'Second');
      const code = `${first}${second}`;

      const fixed = await fixedCode(code, HEX_LENGTH);

      expect(fixed).toBe(code.replaceAll('#ffffff', '#fff'));
    });

    it('WHEN the file uses CRLF THEN the line endings stay', async () => {
      const code = componentSource(
        '`\n    .a {\n      color: #ffffff;\n    }\n  `'
      );
      const crlfCode = code.replaceAll('\n', '\r\n');

      const fixed = await fixedCode(crlfCode, HEX_LENGTH);

      expect(fixed).toBe(crlfCode.replace('#ffffff', '#fff'));
    });

    it('WHEN the file starts with a byte order mark THEN the mark stays', async () => {
      const component = componentSource('`.a { color: #ffffff; }`');
      const code = `${BYTE_ORDER_MARK}${component}`;

      const fixed = await fixedCode(code, HEX_LENGTH);

      expect(fixed).toBe(code.replace('#ffffff', '#fff'));
    });
  });

  describe('GIVEN an escaped CSS quote in a template literal', () => {
    it('WHEN a rule would change the case of its words THEN the text is unchanged', async () => {
      const content = String.raw`content: "\\"Hello World\\"";`;
      const code = componentSource(`\`.a { ${content} }\``);

      const fixed = await fixedCode(code, KEYWORD_CASE);

      expect(fixed).toBe(code);
    });
  });

  describe('GIVEN an emoji before the styles', () => {
    it.each(["'\u{1F680}', ", "'\u{1F680}\u{1F680}',\n  "])(
      'WHEN the edit info is computed for template: %j THEN it covers the value',
      async (template) => {
        const code = `@Component({ template: ${template}styles: \`.a { color: #aabbcc; }\` }) class A {}`;

        const edited = await quickFixedCode(code, HEX_LENGTH);

        expect(edited).toBe(code.replace('#aabbcc', '#abc'));
      }
    );
  });

  describe('GIVEN a fix that would break the string', () => {
    it('WHEN it adds the closing quote THEN the text is unchanged', async () => {
      const code = componentSource('".a { background: url(a.png); }"');

      const fixed = await fixedCode(code, URL_QUOTES);

      expect(fixed).toBe(code);
    });

    it('WHEN it adds the closing quote THEN the problem is still reported', async () => {
      const code = componentSource('".a { background: url(a.png); }"');
      const options = inlineStylesOptions(code, URL_QUOTES);

      const { results } = await stylelintApi.lint({ ...options, fix: true });

      const warnings = results[0]?.warnings ?? [];
      const rules = warnings.map(({ rule }) => rule);

      expect(rules).toStrictEqual(['function-url-quotes']);
    });

    it('WHEN it adds a line break to a quoted string THEN the text is unchanged', async () => {
      const code = componentSource("'.a { color: red; } .b { color: red; }'");

      const fixed = await fixedCode(code, RULE_EMPTY_LINE);

      expect(fixed).toBe(code);
    });

    it('WHEN it adds an interpolation THEN the text is unchanged', () => {
      const code = componentSource('`.a { color: red; }`');
      const { root } = postcss().process(code, { syntax: inlineStylesSyntax });

      root.walkDecls((declaration) => {
        declaration.value = '${red}';
      });

      const written = root.toString(inlineStylesSyntax);

      expect(written).toBe(code);
    });
  });

  describe('GIVEN nothing to fix', () => {
    it('WHEN the styles have no problem THEN the text is identical', async () => {
      const code = componentSource('[`\n  .a  { color:red }\n\n`, "", SHARED]');

      const fixed = await fixedCode(code, HEX_LENGTH);

      expect(fixed).toBe(code);
    });

    it('WHEN the styles hold no CSS node THEN the text is identical', async () => {
      const code = componentSource('`  ;  `');

      const fixed = await fixedCode(code, HEX_LENGTH);

      expect(fixed).toBe(code);
    });

    it('WHEN the file has no component THEN the text is identical', async () => {
      const code = "export const color = '#ffffff';\n";

      const fixed = await fixedCode(code, HEX_LENGTH);

      expect(fixed).toBe(code);
    });
  });
});
