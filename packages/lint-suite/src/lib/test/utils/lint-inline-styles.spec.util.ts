import assert from 'node:assert/strict';

import stylelintApi from 'stylelint';
import type { Config, LinterOptions } from 'stylelint';

import { inlineStylesSyntax } from '../../inline-styles.ts';
import type { LintRules } from '../common/inline-styles.type.ts';

const CODE_FILENAME = 'table.component.ts';

export const componentSource = (styles: string, name = 'Table'): string => {
  const metadata = `  selector: 'app-x',\n  styles: ${styles}\n`;

  return `@Component({\n${metadata}})\nexport class ${name} {}\n`;
};

export const inlineStylesOptions = (
  code: string,
  rules: LintRules
): LinterOptions => {
  const config: Config = { customSyntax: inlineStylesSyntax, rules };
  const options: LinterOptions = { code, codeFilename: CODE_FILENAME, config };

  return options;
};

export const positionsOf = async (
  code: string,
  rules: LintRules
): Promise<string[]> => {
  const options = inlineStylesOptions(code, rules);
  const { results } = await stylelintApi.lint(options);
  const [first] = results;

  assert.ok(first);
  assert.deepEqual(first.invalidOptionWarnings, []);

  return first.warnings.map(({ rule, line, column }) => {
    return `${rule} ${line}:${column}`;
  });
};
