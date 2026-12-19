import type { Config } from 'prettier';

import { MAX_LINE_LENGTH } from './lib/line-length.const.ts';

/**
 * Prettier config matching the lint-suite ESLint and Stylelint presets, for every file type Prettier formats.
 *
 * Options:
 * - `singleQuote: true`: single quotes for strings.
 * - `semi: true`: semicolons at the end of statements.
 * - `tabWidth: 2`: two-space indent.
 * - `printWidth: 135`: wrap lines past 135 characters, the same limit as the ESLint `@stylistic/max-len` rule.
 * - `trailingComma: 'none'`: no trailing commas.
 * - `bracketSpacing: true`: spaces inside object braces, `{ a }`.
 * - `bracketSameLine: true`: the `>` of a multi-line HTML or JSX tag stays on the last attribute's line.
 * - `arrowParens: 'always'`: parentheses around a single arrow-function parameter, `(x) => x`.
 * - `endOfLine: 'lf'`: LF line endings.
 *
 * Overrides:
 * - `*.html`: `parser: 'html'`.
 * - `*.component.html`: `parser: 'angular'`, for Angular template syntax.
 */
export const prettier: Config = {
  singleQuote: true,
  semi: true,
  tabWidth: 2,
  printWidth: MAX_LINE_LENGTH,
  trailingComma: 'none',
  bracketSpacing: true,
  bracketSameLine: true,
  arrowParens: 'always',
  endOfLine: 'lf',
  overrides: [
    { files: '*.html', options: { parser: 'html' } },
    { files: '*.component.html', options: { parser: 'angular' } }
  ]
};
