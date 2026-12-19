import type { OxlintConfig } from 'oxlint';

import { base } from './base.ts';
import { boundaries } from './boundaries.ts';
import { javascript } from './javascript.ts';
import { typescript } from './typescript.ts';

/**
 * The full lint-suite rule set for JavaScript and TypeScript files. Compose it with `defineLintSuiteConfig`, then add
 * opt-in presets such as `angular` or `vitest`.
 *
 * Categories: `correctness` off.
 *
 * Examples: [all rule pages](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/README.md).
 *
 * Includes, in order:
 * - {@link base}: shared practices, size limits and stylistic rules.
 * - {@link javascript}: ESLint's recommended core rules.
 * - {@link typescript}: type-free TypeScript, import and `local` code-shape rules.
 * - {@link boundaries}: layer and workspace-project import boundaries.
 */
export const recommended: OxlintConfig = {
  categories: { correctness: 'off' },
  extends: [base, javascript, typescript, boundaries]
};
