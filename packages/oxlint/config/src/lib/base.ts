import type { OxlintConfig } from 'oxlint';

import { baseLimits } from './base-limits.ts';
import { basePractices } from './base-practices.ts';
import { baseRecommended } from './base-recommended.ts';

/**
 * Shared practices, size limits and stylistic rules for every JavaScript and TypeScript file oxlint lints.
 *
 * Categories: `correctness` off. Enables oxlint's native `import` plugin.
 *
 * Examples: [rules of the `base` ESLint preset](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/base.md).
 *
 * Recommended (all files):
 * - `@stylistic/jsx-curly-brace-presence`: no needless braces around JSX string props and children; JSX elements passed
 *   as prop values must be wrapped in braces.
 * - `@stylistic/jsx-function-call-newline`: line breaks around a multi-line JSX element passed as a function argument.
 * - `@stylistic/lines-between-class-members`: a blank line between class members, except after overloads and
 *   single-line members.
 * - `@stylistic/spaced-comment`: a space after `//` and `/*`; balanced block comments; `///` and `/*!` markers allowed.
 * - `import/export`: no invalid exports, such as exporting the same name twice.
 *
 * Recommended (JavaScript files only):
 * - `import/default`: a default import needs a default export in the imported module.
 * - `import/named`: named imports must match a named export of the imported module.
 * - `import/namespace`: properties read from a namespace import must exist in the module.
 * - `import/no-duplicates` (warn): import each module in one statement.
 * - `import/no-named-as-default` (warn): do not name a default import after one of the module's named exports.
 * - `import/no-named-as-default-member` (warn): do not read a named export as a property of the default export.
 * - `import/no-self-import` (warn): a module must not import itself.
 *
 * Practices (all files):
 * - `@stylistic/padding-line-between-statements`: a blank line between an `export` and a following `export` or `const`,
 *   after variable declarations, and before `for`, `if`, `return`, `throw`, `switch`, `try`, `class` and `function`.
 * - `eslint/array-callback-return`: callbacks of `map()`, `filter()` and similar array methods return a value on every path.
 * - `eslint/eqeqeq`: use `===` and `!==`; `== null` is allowed.
 * - `eslint/grouped-accessor-pairs`: a property's getter and setter sit together, getter first.
 * - `eslint/max-depth` (warn): blocks nest at most 4 deep.
 * - `eslint/max-params` (warn): at most 4 parameters per function.
 * - `eslint/no-alert`: no `alert`, `confirm` or `prompt`.
 * - `eslint/no-console` (warn): no `console` calls except `console.warn` and `console.error`.
 * - `eslint/no-constructor-return`: a constructor returns no value.
 * - `eslint/no-debugger`: no `debugger` statements.
 * - `eslint/no-else-return`: no `else` or `else if` after an `if` block that returns.
 * - `eslint/no-eval`: no `eval()`.
 * - `eslint/no-lonely-if`: no `if` as the only statement of an `else` block; use `else if`.
 * - `eslint/no-multi-assign`: no chained assignments such as `a = b = c`.
 * - `eslint/no-nested-ternary`: no nested ternary expressions.
 * - `eslint/no-object-constructor`: no `Object()` call without an argument; use `{}`.
 * - `eslint/no-param-reassign`: do not reassign function parameters.
 * - `eslint/no-self-compare`: no comparing a value with itself.
 * - `eslint/no-underscore-dangle`: no leading or trailing `_` in identifiers, `this._x` and `obj._x` included; declaring
 *   a parameter, destructured name, object key, class, class member or type with one is not reported.
 * - `eslint/no-unreachable-loop`: no loop whose body can only run once.
 * - `eslint/no-useless-assignment`: no assignments whose value is never read.
 * - `eslint/no-useless-concat`: no concatenation of two literals.
 * - `eslint/no-var`: use `let` or `const`, not `var`.
 * - `eslint/object-shorthand`: use shorthand properties and methods in object literals.
 * - `eslint/prefer-arrow-callback`: use arrow functions for callbacks, named function expressions included.
 * - `eslint/prefer-const`: use `const` for variables that are never reassigned.
 * - `eslint/prefer-template`: use template literals instead of string concatenation.
 * - `eslint/radix`: pass the radix argument to `parseInt()`.
 * - `eslint/sort-imports`: sort the named members inside each import; the order of import statements is not checked.
 * - `eslint/yoda`: no "Yoda" conditions such as `1 === x`.
 *
 * Limits (all files):
 * - `eslint/class-methods-use-this`: class methods and function-valued class fields must use `this`.
 * - `eslint/complexity` (warn): cyclomatic complexity of at most 10 per function.
 * - `eslint/max-lines`: at most 150 lines per file, blank lines and comments not counted.
 * - `eslint/max-lines-per-function` (warn): at most 50 lines per function, blank lines and comments not counted.
 *
 * Limits (spec, test and e2e files, `.ts` and `.js`):
 * - `eslint/complexity` (warn): cyclomatic complexity of at most 3.
 * - `eslint/max-lines`: at most 300 lines per file, blank lines and comments not counted.
 *
 * Turned off:
 * - `eslint/max-lines-per-function` in spec, test and e2e files: a `describe` callback holds a whole suite.
 * - `eslint/class-methods-use-this` in `.state.ts` files: NGXS `@Action` handlers are class methods that work through
 *   `ctx: StateContext` and the action argument, so most never use `this`.
 */
export const base: OxlintConfig = {
  categories: { correctness: 'off' },
  plugins: ['import'],
  extends: [baseRecommended, basePractices, baseLimits]
};
