import { defineConfig } from 'eslint/config';

import { typescriptConsistency } from './typescript-consistency.ts';
import { typescriptImports } from './typescript-imports.ts';
import { typescriptOverrides } from './typescript-overrides.ts';
import { typescriptRecommended } from './typescript-recommended.ts';
import { typescriptSafety } from './typescript-safety.ts';

/**
 * Type-aware TypeScript rules for `.ts`, `.tsx`, `.cts` and `.mts` files: type safety, readable code shape, naming,
 * type imports and import order. Turns on `projectService` for type information.
 *
 * Extends: [`@eslint/js` `recommended`](https://eslint.org/docs/latest/rules),
 * [typescript-eslint `recommended`](https://typescript-eslint.io/users/configs#recommended) and
 * [eslint-plugin-import-x `typescript`](https://github.com/un-ts/eslint-plugin-import-x#readme).
 *
 * [All rules with examples](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/typescript.md).
 *
 * Recommended:
 * - `@typescript-eslint/adjacent-overload-signatures`: overload signatures of one function sit next to each other.
 *
 * Safety:
 * - `local/arrow-fits-line`: an expression-bodied arrow whose body wraps gets a block body. Fixes.
 * - `local/call-result-name`: the result of a call gets a name before a property is read from it, `getData().name`, and so
 *   does `inject()` before any use. A signal read, `user().name`, is fine; the types tell it apart.
 * - `local/chain-fits-line`: two or more calls in one chain stay on one line.
 * - `local/chain-receiver-name`: a member chain starts on a name, never on an inline expression.
 * - `local/explicit-accessibility`: every class member states `public`, `private` or `protected`. Fixes.
 * - `local/max-condition-operands`: an `if` condition holds at most 3 operands joined by `&&` or `||`.
 * - `local/named-callback`: an inline callback has at most one statement; a longer one gets a name above the call.
 * - `local/no-call-in-condition`: no call inside an `if` condition, or inside a compound `const` (`a && f()`, `!f()`)
 *   that feeds one; `const ok = f()` and `f() ?? x` are fine. Type predicates and `this.x()` reads are exempt.
 * - `local/no-commented-out-code`: no comment that holds code; words, directives and JSDoc examples are fine.
 * - `local/no-grouped-condition`: no mixed `&&` / `||` groups in an `if` or `const` condition; name the group.
 * - `local/no-inline-object-types`: an object type literal appears only as the body of a type alias.
 * - `local/no-inline-return-object`: never return an object literal inline; name it first. Fixes when the function declares
 *   its return type.
 * - `local/no-inner-function`: a named function inside another function moves out when it can, and takes outer values as
 *   arguments. A function that uses `this` or a variable that changes stays, and so does a callback with outer values.
 * - `local/no-nested-object-value`: a nested object, array of objects, ternary or chain used as a property value gets a
 *   name first.
 * - `local/no-spread-expression`: spread only a name or a member access.
 * - `local/no-unused-exports`: an export no file in the program imports is dead; entry points and files that the
 *   package.json names are exempt, an inner `index.ts` is not.
 * - `local/one-line-guard`: a lone `return`/`throw`/`continue`/`break` guard drops its braces when it fits in 135 characters.
 * - `local/readonly-type-properties`: primitive-typed type and interface properties are `readonly`; arrays stay `T[]`,
 *   never `readonly T[]`. Suggestions only.
 * - `local/ternary-branch-shape`: a ternary branch is a name, literal or plain member access.
 * - `local/test-file-shape`: no spec-support, helpers or `__mocks__` files; stubs, mocks and spec utils live under
 *   `test/`, and stubs are typed `UPPER_SNAKE_STUB: Type`.
 * - `local/type-placement`: exported types live in `common/*.type.ts`, `*.type.ts` files hold no runtime values,
 *   `*.const.ts` files export only consts, and type-only imports come from `*.type.ts`, `*.schema.ts`, a common barrel
 *   or the API of a slice, `<slice>/api/index.ts`.
 * - `local/util-purity`: files in `utils/` are named `*.util.ts` and hold pure code: no fs, process, `Date.now()`,
 *   module-level `let`, or `Map` that changes.
 * - `@typescript-eslint/explicit-function-return-type`: functions and class methods declare their return type.
 * - `@typescript-eslint/parameter-properties`: no constructor parameter properties; declare class fields explicitly.
 * - `no-restricted-syntax`: no `enum` or `namespace`, which are not erasable syntax; use literal unions, `as const`
 *   objects and modules. No `void firstValueFrom(...)` or `void lastValueFrom(...)`, which hide a rejection, unless
 *   `catchError` in the pipe or `.catch()` handles it. No `typeof` or `ReturnType` in a type outside a type alias, which
 *   hides the type; use the exported type, or give it a name. A member of an object type in an alias is reported too.
 *   `Meta<typeof Button>` of Storybook is allowed.
 * - `@typescript-eslint/no-empty-function`: no empty functions.
 * - `@typescript-eslint/no-unused-vars`: no unused variables.
 * - `@typescript-eslint/no-use-before-define`: no use of a variable, function or class before its definition.
 * - `@typescript-eslint/no-explicit-any`: no `any` type.
 * - `@typescript-eslint/no-unsafe-assignment`: no assigning an `any` value to variables and properties.
 * - `@typescript-eslint/no-unsafe-call`: no calling an `any` value.
 * - `@typescript-eslint/no-unsafe-member-access`: no member access on an `any` value.
 * - `@typescript-eslint/no-unsafe-return`: no returning an `any` value from a function.
 * - `@typescript-eslint/no-unsafe-argument`: no passing an `any` value as an argument.
 * - `@typescript-eslint/no-empty-object-type`: no accidental `{}` "empty object" type.
 * - `@typescript-eslint/no-generated-empty-object-type`: no type operations that resolve to the `{}` type.
 * - `@typescript-eslint/no-unsafe-enum-assignment`: no assigning a non-enum value where an enum is expected.
 * - `@typescript-eslint/no-unsafe-function-type`: no built-in `Function` type.
 * - `@typescript-eslint/no-wrapper-object-types`: no `String`, `Number`, `Boolean` and other wrapper object types.
 * - `@typescript-eslint/explicit-module-boundary-types`: exported functions and public methods declare argument and
 *   return types.
 * - `@typescript-eslint/no-non-null-assertion`: no `!` non-null assertions.
 * - `@typescript-eslint/prefer-nullish-coalescing`: use `??` instead of `||` for defaults.
 * - `@typescript-eslint/prefer-optional-chain`: use `?.` instead of chained `&&` checks.
 * - `@typescript-eslint/no-floating-promises`: every promise is awaited or handled; `void promise` marks one as ignored.
 * - `@typescript-eslint/no-misused-promises`: no promises where they are not handled, such as an `if` condition or
 *   a void callback.
 * - `@typescript-eslint/no-deprecated`: no use of anything marked `@deprecated`.
 * - `@typescript-eslint/promise-function-async`: a function that returns a promise is marked `async`.
 * - `@typescript-eslint/await-thenable`: no `await` on a value that is not a promise.
 * - `@typescript-eslint/no-inferrable-types` (warn): no type annotation on a number, string or boolean that the
 *   initializer already gives.
 * - `@typescript-eslint/no-require-imports`: no `require()`.
 * - `@typescript-eslint/only-throw-error`: throw only `Error` values; `any` and `unknown` values pass.
 * - `@typescript-eslint/no-array-delete`: no `delete` on array elements.
 * - `@typescript-eslint/return-await`: `return await` inside `try`/`catch`, plain `return` elsewhere.
 * - `@typescript-eslint/require-await`: an `async` function must `await` something.
 * - `@typescript-eslint/restrict-template-expressions`: no objects, arrays or `unknown` values in template literals;
 *   `null`, `undefined`, `any`, `RegExp`, `Error`, `URL` and `URLSearchParams` values are allowed.
 * - `@typescript-eslint/restrict-plus-operands`: no `+` on objects and other invalid operands; mixing strings, numbers,
 *   booleans and nullish values is allowed.
 * - `@typescript-eslint/prefer-as-const`: use `as const` instead of repeating a literal type.
 * - `@typescript-eslint/no-shadow`: no declaration that shadows a variable from an outer scope.
 * - `@typescript-eslint/switch-exhaustiveness-check`: a `switch` on a union handles every member.
 * - `@typescript-eslint/no-unused-expressions`: no expression statements that have no effect; `a && b()` and ternaries
 *   are allowed.
 * - `@typescript-eslint/no-useless-constructor`: no constructor that does nothing.
 * - `@typescript-eslint/dot-notation`: use `obj.key` instead of `obj['key']` where possible.
 * - `@typescript-eslint/no-unnecessary-condition`: no condition whose type is always truthy or always falsy.
 * - `@typescript-eslint/no-confusing-void-expression`: a `void`-typed expression appears only as a statement; arrow
 *   shorthand bodies and `void`-prefixed expressions are allowed.
 * - `@typescript-eslint/no-dynamic-delete`: no `delete` with a computed key.
 * - `@typescript-eslint/no-extraneous-class`: no classes used as namespaces; decorated classes are allowed.
 * - `@typescript-eslint/no-invalid-void-type`: `void` only as a return type or generic argument.
 * - `@typescript-eslint/unified-signatures`: no two overloads that one signature with a union or optional parameter covers.
 * - `@typescript-eslint/no-non-null-asserted-nullish-coalescing`: no `!` on the left of `??`.
 * - `@typescript-eslint/prefer-find`: use `find()` instead of `filter()[0]`.
 * - `@typescript-eslint/prefer-for-of`: use `for-of` instead of an index loop where the index is only used to read.
 * - `@typescript-eslint/prefer-includes`: use `includes()` instead of `indexOf() !== -1`.
 * - `@typescript-eslint/prefer-string-starts-ends-with`: use `startsWith()` and `endsWith()` instead of other substring
 *   checks.
 * - `@typescript-eslint/prefer-regexp-exec`: use `RegExp#exec` instead of `String#match` without the global flag.
 * - `@typescript-eslint/no-base-to-string`: no turning an object into text when the result is `[object Object]`.
 * - `@typescript-eslint/no-duplicate-type-constituents`: no type listed twice in a union or intersection. Fixes.
 * - `@typescript-eslint/no-for-in-array`: no `for-in` loop over an array.
 * - `@typescript-eslint/no-implied-eval`: no code passed as text to `setTimeout`, `setInterval` or `new Function`.
 * - `@typescript-eslint/no-redundant-type-constituents`: no union or intersection member that another member makes useless,
 *   as in `'small' | string`.
 * - `@typescript-eslint/no-unnecessary-type-assertion`: no type assertion or `!` that does not change the type. Fixes.
 * - `@typescript-eslint/no-unsafe-enum-comparison`: no comparing an enum value with a number or text.
 * - `@typescript-eslint/no-unsafe-unary-minus`: no `-` in front of a value that is not a `number` or `bigint`.
 * - `@typescript-eslint/prefer-promise-reject-errors`: reject a promise only with an `Error`.
 * - `@typescript-eslint/no-misused-spread`: no spreading a class instance, a text or another value that spread breaks.
 * - `@typescript-eslint/related-getter-setter-pairs`: a setter accepts every value its getter returns.
 * - `@typescript-eslint/require-array-sort-compare`: `sort()` and `toSorted()` get a compare function; arrays of strings
 *   are exempt.
 * - `@typescript-eslint/use-unknown-in-catch-callback-variable`: the error in a promise `.catch()` has the type `unknown`.
 * - `@typescript-eslint/unbound-method`: no passing an instance method without its object; static methods are allowed.
 *
 * Consistency:
 * - `@typescript-eslint/consistent-type-assertions`: no `as` or `<T>` type assertions, except `as const`; the same in tests and
 *   stories.
 * - `@typescript-eslint/consistent-type-definitions`: object types use `type`, not `interface`.
 * - `@typescript-eslint/consistent-type-imports`: type-only imports use a separate `import type` statement.
 * - `@typescript-eslint/naming-convention`: camelCase by default; variables may be UPPER_CASE, types PascalCase;
 *   properties may be camelCase, PascalCase or snake_case, and in types and object literals also UPPER_CASE or with a
 *   double leading underscore (`__typename`); keys that need quotes are free.
 *
 * Imports:
 * - `import-x/order`: imports grouped builtin (`@angular` and `@nestjs` first), external, internal, parent and sibling,
 *   index; a blank line between groups; alphabetical inside each group.
 * - `import-x/no-duplicates`: no importing one module in several statements.
 * - `import-x/no-useless-path-segments`: no unneeded path segments in imports.
 * - `import-x/newline-after-import`: a blank line after the last import.
 * - `import-x/first`: imports come before any other statement.
 * - `import-x/no-mutable-exports`: no exported `let` or `var`.
 * - `import-x/no-self-import`: a module never imports itself.
 * - `import-x/no-self-package-import`: a package never imports itself by name through its own `exports`.
 * - `import-x/no-cycle`: no import cycles, checked 2 modules deep; external packages ignored.
 * - `import-x/consistent-type-specifier-style`: `import type { A }`, never `import { type A }`.
 * - `import-x/no-anonymous-default-export`: default exports have a name.
 *
 * Overrides:
 * - `@typescript-eslint/prefer-readonly`: private members never reassigned outside the constructor are `readonly`.
 *
 * Turned off:
 * - `import-x/namespace`, `import-x/default`: TypeScript already reports a missing export.
 * - `import-x/no-named-as-default`: a default import may share its name with a named export of the same module.
 * - `import-x/no-named-as-default-member`: it reports normal uses of a default import, such as `tseslint.parser`.
 * - `import-x/no-unresolved`: TypeScript already reports an import it cannot find.
 *
 * Turned off in `*.action.ts` and `*.actions.ts`:
 * - `@typescript-eslint/parameter-properties`: NGXS actions carry their payload as constructor parameter properties
 *   (`constructor(public name: string) {}`).
 * - `@typescript-eslint/no-namespace`, and the namespace ban in `no-restricted-syntax`: NGXS groups related actions in a
 *   namespace (`export namespace TodoActions`). The rest of `no-restricted-syntax` stays.
 * - `@typescript-eslint/no-extraneous-class`: an NGXS action without a payload is a class with only
 *   `static readonly type`.
 *
 * Turned off in `*.stub.ts`:
 * - `@typescript-eslint/no-inferrable-types`: `local/test-file-shape` requires `STUB: Type` annotations.
 *
 * Turned off in `*.state.ts`:
 * - `@typescript-eslint/unbound-method`: NGXS handlers destructure the methods of their context, as in
 *   `add({ patchState }: StateContext<Todos>)`.
 *
 * Turned off in test files (`*.spec.ts`, `*.test.ts`, `*.spec.js`, `*.test.js`, `*.e2e.ts`, `*.e2e.js`):
 * - `no-empty-function`, `@typescript-eslint/no-empty-function`: stubs and mocks may be empty functions.
 * - `@typescript-eslint/unbound-method`: methods may be passed unbound, as in `expect(obj.method)`.
 *
 * Turned off in all test code: files such as `*.spec.ts`, `*.stories.ts` and `*.stub.ts`, and folders such as `test/` and
 * `*-e2e/`:
 * - `local/named-callback`: test cases and their setup are long callbacks by nature.
 * - `local/call-result-name`: `expect(load()).resolves` and short reads are fine in a test.
 * - `local/no-inner-function`: a helper may stand inside the test that uses it.
 *
 * Turned off in `*.stories.ts`:
 * - `@typescript-eslint/naming-convention`: story exports are PascalCase, as in `export const Primary`.
 */
export const typescript = defineConfig([
  ...typescriptRecommended,
  ...typescriptSafety,
  ...typescriptConsistency,
  ...typescriptImports,
  ...typescriptOverrides
]);
