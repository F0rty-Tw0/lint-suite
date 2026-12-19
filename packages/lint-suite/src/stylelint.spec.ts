import { join } from 'node:path';

import stylelintApi from 'stylelint';
import type { LinterOptions } from 'stylelint';
import { describe, expect, it, onTestFinished, vi } from 'vitest';

import { stylelint } from './stylelint.ts';

const FIXTURES = join(import.meta.dirname, 'test/fixtures/bem-pattern');

const reportedRules = async (
  folder: string,
  fileName: string,
  code: string
): Promise<string[]> => {
  const cwd = vi.spyOn(process, 'cwd').mockReturnValue(folder);

  onTestFinished(() => cwd.mockRestore());

  const codeFilename = join(folder, fileName);
  const options: LinterOptions = { code, codeFilename, config: stylelint };
  const { results } = await stylelintApi.lint(options);
  const warnings = results[0]?.warnings ?? [];

  return warnings.map((warning) => warning.rule);
};

describe('FEATURE: stylelint preset', () => {
  describe('GIVEN a stylesheet without a component', () => {
    it('WHEN a selector can never match THEN it is reported', async () => {
      const code = '.a :is(.b::before) {\n  color: red;\n}\n';

      const rules = await reportedRules(import.meta.dirname, 'x.scss', code);

      expect(rules).toContain('selector-no-unmatchable');
    });
  });

  describe('GIVEN a stylesheet beside a component file with the same name', () => {
    it('WHEN a class is outside the block THEN it is reported once', async () => {
      const code = '.card {\n  color: red;\n}\n';

      const rules = await reportedRules(FIXTURES, 'table.scss', code);
      const bemRules = rules.filter(
        (rule) => rule === 'lint-suite/bem-pattern'
      );

      expect(bemRules).toHaveLength(1);
    });

    it('WHEN the class is the block THEN it is not reported', async () => {
      const code = '.table {\n  color: red;\n}\n';

      const rules = await reportedRules(FIXTURES, 'table.scss', code);

      expect(rules).not.toContain('lint-suite/bem-pattern');
    });
  });
});
