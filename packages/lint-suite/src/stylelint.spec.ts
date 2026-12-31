import { join } from 'node:path';

import stylelintApi from 'stylelint';
import type { LinterOptions, Warning } from 'stylelint';
import { describe, expect, it, onTestFinished, vi } from 'vitest';

import { componentSource } from './lib/test/utils/lint-inline-styles.spec.util.ts';
import { stylelint } from './stylelint.ts';

const FIXTURES = join(import.meta.dirname, 'test/fixtures/bem-pattern');

const reportedWarnings = async (folder: string, fileName: string, code: string): Promise<Warning[]> => {
  const cwd = vi.spyOn(process, 'cwd').mockReturnValue(folder);

  onTestFinished(() => cwd.mockRestore());

  const codeFilename = join(folder, fileName);
  const options: LinterOptions = { code, codeFilename, config: stylelint };
  const { results } = await stylelintApi.lint(options);

  return results[0]?.warnings ?? [];
};

const reportedRules = async (folder: string, fileName: string, code: string): Promise<string[]> => {
  const warnings = await reportedWarnings(folder, fileName, code);

  return warnings.map((warning) => warning.rule);
};

describe('FEATURE: stylelint preset', () => {
  describe('GIVEN a stylesheet without a component', () => {
    it('WHEN a selector can never match THEN it is reported', async () => {
      const code = '.a :is(.b::before) {\n  color: red;\n}\n';

      const rules = await reportedRules(import.meta.dirname, 'x.scss', code);

      expect(rules).toContain('selector-no-unmatchable');
    });

    it('WHEN a comment holds code THEN it is reported', async () => {
      const code = '.a {\n  color: inherit;\n\n  // gap: 1px;\n}\n';

      const rules = await reportedRules(import.meta.dirname, 'x.scss', code);

      expect(rules).toStrictEqual(['lint-suite/no-commented-out-code']);
    });

    it('WHEN it holds only comments THEN it is reported once', async () => {
      const rules = await reportedRules(import.meta.dirname, 'x.scss', '// The styles of the page\n');

      expect(rules).toStrictEqual(['lint-suite/no-commented-out-code']);
    });
  });

  describe('GIVEN a stylesheet beside a component file with the same name', () => {
    it('WHEN a class is outside the block THEN it is reported once', async () => {
      const code = '.card {\n  color: red;\n}\n';

      const rules = await reportedRules(FIXTURES, 'table.scss', code);
      const bemRules = rules.filter((rule) => rule === 'lint-suite/bem-pattern');

      expect(bemRules).toHaveLength(1);
    });

    it('WHEN the class is the block THEN it is not reported', async () => {
      const code = '.table {\n  color: red;\n}\n';

      const rules = await reportedRules(FIXTURES, 'table.scss', code);

      expect(rules).not.toContain('lint-suite/bem-pattern');
    });
  });

  describe('GIVEN a component file with inline styles', () => {
    it('WHEN they break two rules THEN both are reported', async () => {
      const code = componentSource('`.card { margin: 0px; }`');

      const rules = await reportedRules(FIXTURES, 'table.ts', code);

      expect(rules).toHaveLength(2);
      expect(rules).toContain('lint-suite/bem-pattern');
      expect(rules).toContain('length-zero-no-unit');
    });

    it('WHEN an emoji and a longer name come first THEN the BEM problem is at its selector', async () => {
      const component = componentSource('`\n  .table,\n  .table a { color: red; }`');
      const code = `/* \u{1F680} */ ${component}`;

      const warnings = await reportedWarnings(FIXTURES, 'table.ts', code);

      const bemWarnings = warnings.filter((warning) => warning.rule === 'lint-suite/bem-pattern');
      const position: unknown = expect.objectContaining({
        line: 5,
        column: 10,
        endLine: 5,
        endColumn: 11
      });

      expect(bemWarnings).toStrictEqual([position]);
    });

    it('WHEN a comment in them holds code THEN it is reported at its line', async () => {
      const code = componentSource('`\n  .table {\n    color: inherit;\n\n    // gap: 1px;\n  }`');

      const warnings = await reportedWarnings(FIXTURES, 'table.ts', code);

      const position: unknown = expect.objectContaining({ rule: 'lint-suite/no-commented-out-code', line: 7, column: 5 });

      expect(warnings).toStrictEqual([position]);
    });

    it('WHEN they hold only a comment THEN they are reported once', async () => {
      const code = componentSource('`/* The styles */`');

      const rules = await reportedRules(FIXTURES, 'table.ts', code);

      expect(rules).toStrictEqual(['lint-suite/no-commented-out-code']);
    });

    it('WHEN they follow the rules THEN nothing is reported', async () => {
      const code = componentSource('`.table { color: inherit; }`');

      const rules = await reportedRules(FIXTURES, 'table.ts', code);

      expect(rules).toStrictEqual([]);
    });
  });

  describe('GIVEN a color in a declaration', () => {
    const writtenOut: [string, string][] = [
      ['red', 'color-named'],
      ['#fff', 'color-no-hex'],
      ['rgb(0 0 0)', 'function-disallowed-list'],
      ['hsl(0deg 0% 0%)', 'function-disallowed-list'],
      ['hwb(0deg 0% 0%)', 'function-disallowed-list'],
      ['lab(50% 40 20)', 'function-disallowed-list'],
      ['lch(50% 40 20deg)', 'function-disallowed-list'],
      ['oklab(50% 0.1 0.1)', 'function-disallowed-list'],
      ['oklch(50% 0.1 20deg)', 'function-disallowed-list'],
      ['color(display-p3 1 0 0)', 'function-disallowed-list']
    ];

    it.each(writtenOut)('WHEN a stylesheet writes out %s THEN %s reports it', async (color, rule) => {
      const code = `.menu {\n  color: ${color};\n}\n`;

      const rules = await reportedRules(import.meta.dirname, 'menu.scss', code);

      expect(rules).toStrictEqual([rule]);
    });

    it.each(writtenOut)('WHEN inline styles write out %s THEN %s reports it', async (color, rule) => {
      const code = componentSource(`\`.table { color: ${color}; }\``);

      const rules = await reportedRules(FIXTURES, 'table.ts', code);

      expect(rules).toStrictEqual([rule]);
    });

    it.each(['rgba(0 0 0)', 'hsla(0deg 0% 0%)'])(
      'WHEN a stylesheet uses the old name in %s THEN it is reported too',
      async (color) => {
        const code = `.menu {\n  color: ${color};\n}\n`;

        const rules = await reportedRules(import.meta.dirname, 'menu.scss', code);

        expect(rules.toSorted()).toStrictEqual(['color-function-alias-notation', 'function-disallowed-list']);
      }
    );

    it.each([
      'var(--app-text)',
      'transparent',
      'currentcolor',
      'light-dark(var(--app-light), var(--app-dark))',
      'color-mix(in srgb, var(--app-text) 50%, transparent)'
    ])('WHEN it is %s THEN nothing is reported', async (color) => {
      const code = `.menu {\n  color: ${color};\n}\n`;

      const rules = await reportedRules(import.meta.dirname, 'menu.scss', code);

      expect(rules).toStrictEqual([]);
    });
  });

  describe('GIVEN a file named after the colors it defines', () => {
    const code = ':root {\n  --app-text: light-dark(#fff, rgb(0 0 0));\n  --app-accent: red;\n}\n';

    it.each([
      '_tokens.scss',
      'tokens.css',
      '_token.scss',
      'theme.scss',
      '_themes.scss',
      'dark-theme.scss',
      '_list.tokens.scss',
      '_color.scss',
      '_colors.scss',
      'palette.css',
      '_palettes.scss'
    ])('WHEN %s writes out colors THEN nothing is reported', async (fileName) => {
      const rules = await reportedRules(import.meta.dirname, fileName, code);

      expect(rules).toStrictEqual([]);
    });

    it.each(['styles.scss', 'mytheme.scss', 'theme-picker.scss'])(
      'WHEN the name is only similar, as in %s, THEN each color is reported',
      async (fileName) => {
        const rules = await reportedRules(import.meta.dirname, fileName, code);

        expect(rules.toSorted()).toStrictEqual(['color-named', 'color-no-hex', 'function-disallowed-list']);
      }
    );

    it('WHEN a component is called theme THEN its colors are reported', async () => {
      const styles = '.theme {\n  color: #fff;\n}\n';

      const rules = await reportedRules(import.meta.dirname, 'theme.component.scss', styles);

      expect(rules).toStrictEqual(['color-no-hex']);
    });

    it('WHEN the styles are inline in theme.ts THEN their colors are reported', async () => {
      const styles = componentSource('`.theme { color: #fff; }`');

      const rules = await reportedRules(import.meta.dirname, 'theme.ts', styles);

      expect(rules).toStrictEqual(['color-no-hex']);
    });

    it('WHEN it breaks another rule THEN that is reported', async () => {
      const rules = await reportedRules(import.meta.dirname, '_tokens.scss', ':root {\n  --app-text: #ffffff;\n}\n');

      expect(rules).toStrictEqual(['color-hex-length']);
    });
  });

  describe('GIVEN a disable comment', () => {
    const disabled = (comment: string, color: string): string => `  /* ${comment} */\n  color: ${color};`;

    const comments: [string, string, string[]][] = [
      ['has no reason', disabled('stylelint-disable-next-line color-no-hex', '#fff'), ['--report-descriptionless-disables']],
      ['hides nothing', disabled('stylelint-disable-next-line color-no-hex -- brand', 'inherit'), ['--report-needless-disables']],
      ['names no rule', disabled('stylelint-disable-next-line -- brand', '#fff'), ['--report-unscoped-disables']],
      ['names its rule and a reason', disabled('stylelint-disable-next-line color-no-hex -- brand', '#fff'), []]
    ];

    it.each(comments)('WHEN it %s in a stylesheet THEN the report fits', async (_title, declaration, expected) => {
      const rules = await reportedRules(import.meta.dirname, 'menu.scss', `.menu {\n${declaration}\n}\n`);

      expect(rules).toStrictEqual(expected);
    });

    it.each(comments)('WHEN it %s in inline styles THEN the report fits', async (_title, declaration, expected) => {
      const code = componentSource(`\`\n.table {\n${declaration}\n}\``);

      const rules = await reportedRules(FIXTURES, 'table.ts', code);

      expect(rules).toStrictEqual(expected);
    });
  });

  describe('GIVEN a TypeScript file without a component', () => {
    it('WHEN it is linted THEN nothing is reported', async () => {
      const code = "export const color = '#ffffff';\n";

      const rules = await reportedRules(import.meta.dirname, 'plain.ts', code);

      expect(rules).toStrictEqual([]);
    });
  });
});
