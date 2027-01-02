import type { OxlintConfig } from 'oxlint';

import { typescriptConsistency } from './typescript-consistency.ts';
import { typescriptImports } from './typescript-imports.ts';
import { typescriptOverrides } from './typescript-overrides.ts';
import { typescriptRecommended } from './typescript-recommended.ts';
import { typescriptSafety } from './typescript-safety.ts';

/**
 * Type-free TypeScript rules, import rules and the `local` plugin's code-shape rules for `.ts`, `.tsx`, `.cts` and
 * `.mts` files. Every rule below is turned on for those files only.
 *
 * Categories: `correctness` off. Enables oxlint's native `import` plugin.
 *
 * Examples: [rules of the `typescript` ESLint preset](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/typescript.md).
 *
 * Recommended:
 * - `typescript/adjacent-overload-signatures`: a function's overload signatures must be consecutive.
 * - `typescript/ban-ts-comment`: no `@ts-ignore` or `@ts-nocheck`; `@ts-expect-error` needs a description.
 * - `typescript/no-duplicate-enum-values`: no duplicate enum member values.
 * - `typescript/no-extra-non-null-assertion`: no doubled `!` non-null assertions.
 * - `typescript/no-misused-new`: no `constructor` in interfaces and no `new` method in classes.
 * - `typescript/no-namespace`: no TypeScript namespaces.
 * - `typescript/no-non-null-asserted-optional-chain`: no `!` after an optional chain.
 * - `typescript/no-this-alias`: do not assign `this` to a variable.
 * - `typescript/no-unnecessary-type-constraint`: no `extends any` or `extends unknown` on type parameters.
 * - `typescript/no-unsafe-declaration-merging`: no class and interface merged under one name.
 * - `typescript/prefer-namespace-keyword`: declare custom modules with `namespace`, not `module`.
 * - `typescript/triple-slash-reference`: no `/// <reference>` directive where an import works.
 *
 * Safety:
 * - `eslint-js/no-restricted-syntax`: no `enum` or `namespace` declarations (the `declare` forms are allowed): they are
 *   not erasable syntax. No `void firstValueFrom(...)` or `void lastValueFrom(...)`, unless `catchError` in the pipe or
 *   `.catch()` handles the rejection. No `typeof` or `ReturnType` in a type outside a type alias, which hides the type; use
 *   the exported type, or give it a name. A member of an object type in an alias is reported too. `Meta<typeof Button>` of
 *   Storybook is allowed.
 * - `eslint/no-shadow`: no declarations that shadow a variable from an outer scope.
 * - `eslint/no-unused-expressions`: no expressions without effect; short-circuit and ternary statements are allowed.
 * - `eslint/no-unused-vars`: no unused variables.
 * - `eslint/no-use-before-define`: no use of a variable, function or class before its definition.
 * - `eslint/no-useless-constructor`: no empty constructors or constructors that only call `super()` with the same
 *   arguments.
 * - `local/arrow-fits-line`: an expression-bodied arrow's body must fit on one line; otherwise use a block with `return`.
 * - `local/call-result-name`: the result of a call with arguments gets a name before a property is read from it,
 *   `find(id).name`, and so does `inject()` before any use. A call without arguments, `getData().name`, passes, because
 *   without types it can be a signal read.
 * - `local/chain-fits-line`: each call in a member-call chain stays on one line; keep the chain together or name a step.
 * - `local/chain-receiver-name`: name an inline computed value before reading a property of it or chaining on it.
 * - `local/explicit-accessibility`: class members state `public`, `private` or `protected`.
 * - `local/max-condition-operands`: at most 3 logical operands in an `if` condition.
 * - `local/named-callback`: an inline callback has at most one statement; a longer one gets a name above the call.
 * - `local/no-commented-out-code`: no comment that holds code; words, directives and JSDoc examples are fine.
 * - `local/no-grouped-condition`: no mixed `&&` / `||` groups in an `if` or `const` condition; name the group.
 * - `local/no-inline-object-types`: object type literals only as the body of a named type alias.
 * - `local/no-inline-return-object`: name an object literal before returning it.
 * - `local/no-inner-function`: a named function inside another function moves out when it can, and takes outer values as
 *   arguments. A function that uses `this` or a variable that changes stays, and so does a callback with outer values.
 * - `local/no-nested-object-value`: name nested objects, arrays of objects, ternaries and call chains before using them
 *   as object property values.
 * - `local/no-spread-expression`: spread only a name or a member access, not an inline expression.
 * - `local/one-line-guard`: a braced `if` with one `return`, `throw`, `continue` or `break` becomes a one-line guard when
 *   it fits in 135 columns.
 * - `local/readonly-type-properties`: primitive-valued type and interface properties must be `readonly`; arrays are
 *   written `T[]`, not `readonly T[]`.
 * - `local/ternary-branch-shape`: each ternary branch is a name, literal or plain member access, not a computation.
 * - `local/test-file-shape`: stubs, mocks, fixtures and test utilities live in fixed paths; stub exports are typed
 *   `UPPER_SNAKE_CASE_STUB` constants and mock factories end in `Mock`.
 * - `local/type-placement`: exported types live in `.type.ts` files under `common/`; `.type.ts` files hold only types,
 *   `.const.ts` files only `const` declarations; internal `import type` statements target type modules
 *   or the API of a slice, `<slice>/api/index.ts`.
 * - `local/util-purity`: files in `utils/` are named `*.util.ts` and stay pure: no I/O, ambient state, nondeterminism,
 *   side effects or module-level mutable state.
 * - `typescript/explicit-function-return-type`: functions and class methods declare their return type.
 * - `typescript/explicit-module-boundary-types`: exported functions and public class methods declare argument and
 *   return types.
 * - `typescript/no-dynamic-delete`: no `delete` with a computed key.
 * - `typescript/no-empty-object-type`: no `{}` type and no empty interfaces.
 * - `typescript/no-explicit-any`: no `any` type.
 * - `typescript/no-extraneous-class`: no classes used as namespaces; decorated classes are allowed.
 * - `typescript/no-inferrable-types` (warn): no type annotation on a variable or parameter initialized to a number,
 *   string or boolean.
 * - `typescript/no-invalid-void-type`: `void` only as a return type or generic argument.
 * - `typescript/no-non-null-asserted-nullish-coalescing`: no `!` on the left operand of `??`.
 * - `typescript/no-non-null-assertion`: no `!` non-null assertions.
 * - `typescript/no-require-imports`: no `require()` calls.
 * - `typescript/no-unsafe-function-type`: no built-in `Function` type.
 * - `typescript/no-wrapper-object-types`: no `String`, `Number`, `Boolean` or other primitive wrapper types.
 * - `typescript/parameter-properties`: no constructor parameter properties; declare class fields instead.
 * - `typescript/prefer-as-const`: use `as const` instead of repeating a literal as its type.
 * - `typescript/prefer-for-of`: use `for-of` when the loop index only reads the array.
 * - `typescript/unified-signatures`: no two overloads that a union or optional parameter could merge into one.
 *
 * Consistency:
 * - `typescript/consistent-type-assertions`: no `as` or angle-bracket type assertions, except `as const`; the same in tests
 *   and stories.
 * - `typescript/consistent-type-definitions`: define object types with `type`, not `interface`.
 * - `typescript/consistent-type-imports`: type-only imports go in a separate `import type` statement.
 *
 * Imports:
 * - `import/no-duplicates`: import each module in one statement.
 * - `import/consistent-type-specifier-style`: write `import type { A }`, not `import { type A }`.
 * - `import/first`: imports come before any other statement.
 * - `import/newline-after-import`: a blank line after the last import.
 * - `import/no-anonymous-default-export`: no anonymous values as default exports.
 * - `import/no-cycle`: no import cycles up to 2 modules deep; external packages are ignored.
 * - `import/no-mutable-exports`: no exported `let` or `var`.
 * - `import/no-self-import`: a module must not import itself.
 *
 * Turned off (overrides):
 * - `eslint/no-empty-function` in spec, test and e2e files, `.ts` and `.js`.
 * - In `.action.ts` and `.actions.ts` files, for NGXS action classes:
 *   - `typescript/parameter-properties`: actions carry their payload as constructor parameter properties.
 *   - `typescript/no-namespace`, and the namespace ban in `eslint-js/no-restricted-syntax`: NGXS groups related actions
 *     in a namespace (`export namespace TodoActions`). The rest of the rule stays.
 *   - `typescript/no-extraneous-class`: an action without a payload is a class with only `static readonly type`.
 * - `typescript/no-inferrable-types` in `.stub.ts` files: `local/test-file-shape` requires typed stubs.
 * - `local/named-callback` in all test code, files such as `*.spec.ts`, `*.stories.ts` and `*.stub.ts`, and folders such as
 *   `test/` and `*-e2e/`: test cases and their setup are long callbacks by nature.
 * - `local/call-result-name` in the same test code: `expect(load()).resolves` and short reads are fine in a test.
 * - `local/no-inner-function` in the same test code: a helper may stand inside the test that uses it.
 */
export const typescript: OxlintConfig = {
  categories: { correctness: 'off' },
  plugins: ['import'],
  extends: [typescriptRecommended, typescriptSafety, typescriptConsistency, typescriptImports, typescriptOverrides]
};
