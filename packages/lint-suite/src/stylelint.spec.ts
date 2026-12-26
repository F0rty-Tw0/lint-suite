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
      const code = '.a {\n  color: red;\n\n  // gap: 1px;\n}\n';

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
      const code = componentSource('`.card { color: #ffffff; }`');

      const rules = await reportedRules(FIXTURES, 'table.ts', code);

      expect(rules).toHaveLength(2);
      expect(rules).toContain('lint-suite/bem-pattern');
      expect(rules).toContain('color-hex-length');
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
      const code = componentSource('`\n  .table {\n    color: red;\n\n    // gap: 1px;\n  }`');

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
      const code = componentSource('`.table { color: red; }`');

      const rules = await reportedRules(FIXTURES, 'table.ts', code);

      expect(rules).toStrictEqual([]);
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
