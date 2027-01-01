import { JS_FILES } from '@lint-suite/rule-internals/common/file-globs.const.ts';
import globals from 'globals';
import type { OxlintConfig } from 'oxlint';

import { toOxlintGlobals } from '../utils/oxlint-globals.util.ts';
import { javascriptRecommended } from './javascript-recommended.ts';

const environment = { ...globals.browser, ...globals.node };
const environmentGlobals = toOxlintGlobals(environment);

/**
 * ESLint's recommended core rules for every JavaScript and TypeScript file; rules TypeScript already checks run on
 * JavaScript files only. JavaScript files also get browser and Node globals.
 *
 * Categories: `correctness` off.
 *
 * Examples: [rules of the `javascript` ESLint preset](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/javascript.md).
 *
 * Recommended (all files):
 * - `eslint-js/no-octal`: no legacy octal literals such as `071`.
 * - `eslint/for-direction`: a `for` loop's update must move the counter toward its end condition.
 * - `eslint/no-array-constructor`: use `[]` instead of the `Array` constructor.
 * - `eslint/no-async-promise-executor`: a `new Promise` executor must not be `async`.
 * - `eslint/no-case-declarations`: no `let`, `const`, `function` or `class` declarations directly in a `case` clause.
 * - `eslint/no-compare-neg-zero`: no comparisons with `-0`; use `Object.is`.
 * - `eslint/no-cond-assign`: no assignments in conditions unless wrapped in extra parentheses.
 * - `eslint/no-constant-binary-expression`: no comparisons or logical expressions whose result never changes.
 * - `eslint/no-constant-condition`: no constant conditions; `while (true)` is allowed.
 * - `eslint/no-control-regex`: no control characters in regular expressions.
 * - `eslint/no-delete-var`: no `delete` on variables.
 * - `eslint/no-dupe-else-if`: no repeated condition in an `if` / `else if` chain.
 * - `eslint/no-duplicate-case`: no duplicate `case` labels.
 * - `eslint/no-empty`: no empty blocks, empty `catch` blocks included.
 * - `eslint/no-empty-character-class`: no empty `[]` character classes in regular expressions.
 * - `eslint/no-empty-function`: no empty functions.
 * - `eslint/no-empty-pattern`: no empty destructuring patterns such as `const {} = value`.
 * - `eslint/no-empty-static-block`: no empty `static {}` blocks.
 * - `eslint/no-ex-assign`: do not reassign the error in a `catch` clause.
 * - `eslint/no-extra-boolean-cast`: no needless `!!` or `Boolean()` where a boolean is already expected.
 * - `eslint/no-fallthrough`: a non-empty `case` must not fall through to the next one.
 * - `eslint/no-global-assign`: no assignments to native objects or read-only globals.
 * - `eslint/no-invalid-regexp`: no invalid patterns in `RegExp` constructors.
 * - `eslint/no-irregular-whitespace`: no irregular whitespace characters, except inside strings.
 * - `eslint/no-loss-of-precision`: no number literals that lose precision at runtime.
 * - `eslint/no-misleading-character-class`: no characters made of several code points in a regex character class.
 * - `eslint/no-nonoctal-decimal-escape`: no `\8` or `\9` escapes in strings.
 * - `eslint/no-prototype-builtins`: do not call `Object.prototype` methods such as `hasOwnProperty` on objects directly.
 * - `eslint/no-regex-spaces`: no runs of spaces in regular expressions; use a quantifier.
 * - `eslint/no-self-assign`: no assignments of a value to itself, properties included.
 * - `eslint/no-shadow-restricted-names`: no bindings named `undefined`, `NaN`, `Infinity`, `eval`, `arguments` or
 *   `globalThis`.
 * - `eslint/no-sparse-arrays`: no holes in array literals such as `[1, , 2]`.
 * - `eslint/no-unassigned-vars`: no `let` or `var` that is read but never assigned.
 * - `eslint/no-unsafe-finally`: no `return`, `throw`, `break` or `continue` in a `finally` block.
 * - `eslint/no-unsafe-optional-chaining`: no optional chains where an `undefined` result throws, such as `(a?.b)()`.
 * - `eslint/no-unused-labels`: no unused labels.
 * - `eslint/no-unused-private-class-members`: no unused `#private` class members.
 * - `eslint/no-useless-backreference`: no regex backreferences that can only match an empty string.
 * - `eslint/no-useless-catch`: no `catch` that only rethrows.
 * - `eslint/no-useless-escape`: no needless escape characters.
 * - `eslint/prefer-rest-params`: use rest parameters instead of `arguments`.
 * - `eslint/prefer-spread`: use spread instead of `.apply()`.
 * - `eslint/preserve-caught-error`: an error thrown from a `catch` block must keep the caught error as its `cause`.
 * - `eslint/require-yield`: generator functions must contain `yield`.
 * - `eslint/use-isnan`: check for `NaN` with `isNaN()` or `Number.isNaN()`, `switch` cases included.
 * - `eslint/valid-typeof`: `typeof` comparisons must use a valid type string.
 *
 * Recommended (JavaScript files only; TypeScript already checks most of these):
 * - `eslint-js/no-dupe-args`: no duplicate parameter names.
 * - `eslint/constructor-super`: a derived class constructor must call `super()`; other constructors must not.
 * - `eslint/getter-return`: getters must return a value.
 * - `eslint/no-class-assign`: do not reassign a class declaration.
 * - `eslint/no-const-assign`: do not reassign `const` variables.
 * - `eslint/no-dupe-class-members`: no duplicate class member names.
 * - `eslint/no-dupe-keys`: no duplicate keys in object literals.
 * - `eslint/no-func-assign`: do not reassign function declarations.
 * - `eslint/no-import-assign`: do not assign to imported bindings.
 * - `eslint/no-new-native-nonconstructor`: no `new` with `Symbol` or `BigInt`.
 * - `eslint/no-obj-calls`: do not call globals such as `Math` or `JSON` as functions.
 * - `eslint/no-redeclare`: no variable redeclarations, built-in globals included.
 * - `eslint/no-setter-return`: setters must not return a value.
 * - `eslint/no-this-before-super`: no `this` or `super` before `super()` in a constructor.
 * - `eslint/no-undef`: no undeclared variables.
 * - `eslint/no-unreachable`: no code after `return`, `throw`, `continue` or `break`.
 * - `eslint/no-unsafe-negation`: no negated left operand of a relational operator, such as `!key in object`.
 * - `eslint/no-unused-expressions`: no expressions without effect, short-circuit and ternary statements included.
 * - `eslint/no-unused-vars`: no unused variables, caught errors or parameters after the last used one.
 * - `eslint/no-with`: no `with` statements.
 */
export const javascript: OxlintConfig = {
  categories: { correctness: 'off' },
  extends: [javascriptRecommended],
  overrides: [{ files: JS_FILES, globals: environmentGlobals }]
};
