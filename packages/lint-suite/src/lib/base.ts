import { defineConfig } from 'eslint/config';

import { baseLimits } from './base-limits.ts';
import { basePractices } from './base-practices.ts';
import { baseRecommended } from './base-recommended.ts';

/**
 * Core practices, import hygiene, code style and size limits for JS and TS files (`.js`, `.jsx`, `.cjs`, `.mjs`, `.ts`,
 * `.tsx`, `.cts`, `.mts`).
 *
 * Extends: [eslint-plugin-import-x `recommended`](https://github.com/un-ts/eslint-plugin-import-x#readme) and
 * [@stylistic/eslint-plugin `recommended`](https://eslint.style/guide/config-presets).
 *
 * [All rules with examples](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/base.md).
 *
 * Practices:
 * - `@eslint-community/eslint-comments/no-unlimited-disable`: an `eslint-disable` comment names the rules it turns off.
 * - `@eslint-community/eslint-comments/require-description`: a comment that disables or
 *   sets a rule gives its reason after `--`.
 * - `no-param-reassign`: no reassigning function parameters.
 * - `no-alert`: no `alert()`, `confirm()` or `prompt()`.
 * - `no-console` (warn): no `console` calls except `console.warn` and `console.error`.
 * - `no-debugger`: no `debugger` statements.
 * - `eqeqeq`: use `===` and `!==`; `== null` stays allowed.
 * - `curly`: braces required, except a single-line body.
 * - `prefer-const`: use `const` for variables never reassigned; a destructuring is flagged only if all its names could be.
 * - `no-var`: use `let` or `const` instead of `var`.
 * - `object-shorthand`: use method and property shorthand in object literals.
 * - `prefer-arrow-callback`: use arrow functions for callbacks.
 * - `no-useless-concat`: no concatenating two literals that could be one.
 * - `prefer-template`: use template literals instead of string concatenation.
 * - `no-nested-ternary`: no ternary inside a ternary.
 * - `no-useless-assignment`: no assigning a value that is never read.
 * - `no-object-constructor`: use `{}` instead of `new Object()`.
 * - `no-else-return`: no `else` or `else if` after a `return`; prefer early returns.
 * - `no-multi-assign`: no chained assignments such as `a = b = c`.
 * - `radix`: `parseInt()` must get its radix argument.
 * - `yoda`: no Yoda conditions such as `if ('red' === color)`.
 * - `complexity` (warn): cyclomatic complexity of a function stays at 10 or less.
 * - `max-depth` (warn): blocks nest at most 4 deep.
 * - `max-lines-per-function` (warn): a function holds at most 50 lines, blank lines and comments not counted.
 * - `max-params` (warn): a function takes at most 4 parameters.
 * - `no-lonely-if`: no `if` as the only statement in an `else` block; use `else if`.
 * - `grouped-accessor-pairs`: a getter and its setter sit together, getter first.
 * - `class-methods-use-this`: a class method that never uses `this` should not be a method.
 * - `no-underscore-dangle`: no leading or trailing underscores in identifiers, `this._x` and `obj._x` included; declaring a
 *   parameter, destructured name, object key, class, class member or type with one is not reported.
 * - `array-callback-return`: callbacks of `map()`, `filter()` and similar array methods return a value on every path.
 * - `no-constructor-return`: a constructor returns no value.
 * - `no-eval`: no `eval()`.
 * - `no-self-compare`: no comparing a value with itself.
 * - `no-unreachable-loop`: no loop whose body can only run once.
 * - `@stylistic/max-len`: lines hold at most 135 characters; comments exempt.
 * - `@stylistic/spaced-comment`: a space after `//` and `/*`; block comments also end with one.
 * - `@stylistic/padding-line-between-statements`: a blank line after a block of variable declarations, after an export
 *   that precedes another export or a `const`, and before `if`, `for`, `return`, `throw`, `switch`, `try`, `class` and
 *   `function`.
 * - `@stylistic/comma-dangle`: no trailing commas.
 * - `@stylistic/indent`: two-space indent, `case` indented one level.
 * - `sort-imports`: named imports inside one import statement are sorted; the order of statements is left to `import-x/order`.
 *
 * Limits:
 * - `max-lines`: a file holds at most 150 lines, blank lines and comments not counted.
 *
 * Limits in test files (`*.spec.ts`, `*.test.ts`, `*.spec.js`, `*.test.js`, `*.e2e.ts`, `*.e2e.js`):
 * - `max-lines`: a test file holds at most 300 lines, blank lines and comments not counted.
 * - `complexity` (warn): cyclomatic complexity of a function stays at 3 or less.
 *
 * Turned off in test files:
 * - `max-lines-per-function`: `describe` blocks may be long.
 *
 * Turned off in `*.state.ts`:
 * - `class-methods-use-this`: NGXS `@Action` handlers are class methods that work through `ctx: StateContext` and the
 *   action argument, so most never use `this`.
 */
export const base = defineConfig([...baseRecommended, ...basePractices, ...baseLimits]);
