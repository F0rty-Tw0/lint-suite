import type { OxlintConfig } from 'oxlint';

import { SPEC_FILES, TEST_DOUBLE_FILES, TS_FILES } from '../common/file-globs.const.ts';

/**
 * Type-aware `typescript/*` rules for `.ts`, `.tsx`, `.cts` and `.mts` files. Turns on oxlint's `typeAware` option,
 * which needs `oxlint-tsgolint`. Add it next to `recommended`.
 *
 * Categories: `correctness` off.
 *
 * Examples: [rules of the `typescript` ESLint preset](https://github.com/F0rty-Tw0/lint-suite/blob/master/docs/rules/typescript.md).
 *
 * Rules (TypeScript files):
 * - `typescript/await-thenable`: only `await` values that are thenables.
 * - `typescript/dot-notation`: use `object.key` instead of `object['key']` where possible, index signatures included.
 * - `typescript/no-array-delete`: no `delete` on array elements.
 * - `typescript/no-base-to-string`: no turning an object into text when the result is `[object Object]`.
 * - `typescript/no-confusing-void-expression`: void-typed expressions only in statement position; arrow shorthand and the
 *   `void` operator are allowed.
 * - `typescript/no-deprecated` (warn): no use of anything marked `@deprecated`.
 * - `typescript/no-duplicate-type-constituents`: no type listed twice in a union or intersection.
 * - `typescript/no-floating-promises`: handle every promise; `void promise` marks one as deliberately ignored.
 * - `typescript/no-for-in-array`: no `for-in` loop over an array.
 * - `typescript/no-generated-empty-object-type`: no type operations that resolve to the empty object type `{}`.
 * - `typescript/no-implied-eval`: no code passed as text to `setTimeout`, `setInterval` or `new Function`.
 * - `typescript/no-misused-promises` (warn): no promises where they are not handled, such as conditions or void callbacks.
 * - `typescript/no-misused-spread`: no spreading a class instance, a text or another value that spread breaks.
 * - `typescript/no-redundant-type-constituents`: no union or intersection member that another member makes useless, as in
 *   `'small' | string`.
 * - `typescript/no-unnecessary-condition`: no conditions whose type is always truthy or always falsy (oxlint nursery).
 * - `typescript/no-unnecessary-type-assertion`: no type assertion or `!` that does not change the type.
 * - `typescript/no-unsafe-argument`: do not pass an `any` value as an argument.
 * - `typescript/no-unsafe-assignment`: do not assign an `any` value to variables or properties.
 * - `typescript/no-unsafe-call`: do not call an `any` value.
 * - `typescript/no-unsafe-class-instance-assignment`: no plain object where an instance of a class is expected.
 * - `typescript/no-unsafe-enum-comparison`: do not compare an enum value with a number or text.
 * - `typescript/no-unsafe-member-access`: do not access members of an `any` value.
 * - `typescript/no-unsafe-return`: do not return an `any` value from a function.
 * - `typescript/no-unsafe-unary-minus`: no `-` in front of a value that is not a `number` or `bigint`.
 * - `typescript/only-throw-error`: throw only `Error` objects; `any` and `unknown` values pass.
 * - `typescript/prefer-find`: use `.find()` instead of `.filter()` followed by `[0]`.
 * - `typescript/prefer-includes`: use `.includes()` instead of comparing `.indexOf()` with `-1`.
 * - `typescript/prefer-nullish-coalescing`: use `??` instead of `||` for nullish defaults.
 * - `typescript/prefer-optional-chain`: use `?.` instead of chained `&&` checks (oxlint nursery).
 * - `typescript/prefer-promise-reject-errors`: reject a promise only with an `Error`.
 * - `typescript/prefer-readonly`: private members never reassigned outside the constructor must be `readonly`.
 * - `typescript/prefer-regexp-exec`: use `RegExp#exec` instead of `String#match` when there is no global flag.
 * - `typescript/prefer-string-starts-ends-with`: use `startsWith` and `endsWith` instead of index or regex checks.
 * - `typescript/promise-function-async`: functions that return a promise must be `async`.
 * - `typescript/related-getter-setter-pairs`: a setter accepts every value its getter returns.
 * - `typescript/require-array-sort-compare`: `sort()` and `toSorted()` get a compare function; arrays of strings are
 *   exempt.
 * - `typescript/require-await`: `async` functions must `await` something or return a promise.
 * - `typescript/restrict-plus-operands`: no `+` on objects and other invalid operands; mixing strings, numbers,
 *   booleans and nullish values is allowed.
 * - `typescript/restrict-template-expressions`: no objects, arrays or `unknown` values in template literals; `null`,
 *   `undefined`, `any`, `RegExp`, `Error`, `URL` and `URLSearchParams` values are allowed.
 * - `typescript/return-await`: `return await` inside `try` / `catch`, a plain `return` elsewhere.
 * - `typescript/switch-exhaustiveness-check`: a `switch` over a union must handle every member.
 * - `typescript/unbound-method`: do not pass an instance method without its object; static methods are allowed.
 * - `typescript/use-unknown-in-catch-callback-variable`: the error in a promise `.catch()` has the type `unknown`.
 *
 * Turned off in test files (`.spec`, `.test` and `.e2e`):
 * - `typescript/no-unsafe-class-instance-assignment`: a stub or mock of a class may be a plain object.
 * - `typescript/unbound-method`: methods may be passed unbound, as in `expect(obj.method)`.
 *
 * Turned off in `.stub.ts`, `.mock.ts` and `.spec.util.ts` files:
 * - `typescript/no-unsafe-class-instance-assignment`: a stub or mock of a class may be a plain object.
 */
export const typescriptTypeAware: OxlintConfig = {
  categories: { correctness: 'off' },
  options: { typeAware: true },
  overrides: [
    {
      files: TS_FILES,
      rules: {
        'typescript/await-thenable': 'error',
        'typescript/dot-notation': [
          'error',
          {
            allowIndexSignaturePropertyAccess: false,
            allowKeywords: true,
            allowPattern: '',
            allowPrivateClassPropertyAccess: false,
            allowProtectedClassPropertyAccess: false
          }
        ],
        'typescript/no-array-delete': 'error',
        'typescript/no-base-to-string': 'error',
        'typescript/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true, ignoreVoidOperator: true }],
        'typescript/no-deprecated': 'warn',
        'typescript/no-duplicate-type-constituents': 'error',
        'typescript/no-floating-promises': ['error', { ignoreVoid: true }],
        'typescript/no-for-in-array': 'error',
        'typescript/no-generated-empty-object-type': 'error',
        'typescript/no-implied-eval': 'error',
        'typescript/no-misused-promises': 'warn',
        'typescript/no-misused-spread': 'error',
        'typescript/no-redundant-type-constituents': 'error',
        'typescript/no-unnecessary-condition': 'error',
        'typescript/no-unnecessary-type-assertion': 'error',
        'typescript/no-unsafe-argument': 'error',
        'typescript/no-unsafe-assignment': 'error',
        'typescript/no-unsafe-call': 'error',
        'typescript/no-unsafe-class-instance-assignment': 'error',
        'typescript/no-unsafe-enum-comparison': 'error',
        'typescript/no-unsafe-member-access': 'error',
        'typescript/no-unsafe-return': 'error',
        'typescript/no-unsafe-unary-minus': 'error',
        'typescript/only-throw-error': 'error',
        'typescript/prefer-find': 'error',
        'typescript/prefer-includes': 'error',
        'typescript/prefer-nullish-coalescing': 'error',
        'typescript/prefer-optional-chain': 'error',
        'typescript/prefer-promise-reject-errors': 'error',
        'typescript/prefer-readonly': 'error',
        'typescript/prefer-regexp-exec': 'error',
        'typescript/prefer-string-starts-ends-with': 'error',
        'typescript/promise-function-async': 'error',
        'typescript/related-getter-setter-pairs': 'error',
        'typescript/require-array-sort-compare': 'error',
        'typescript/require-await': 'error',
        'typescript/restrict-plus-operands': 'error',
        'typescript/restrict-template-expressions': ['error', { allowBoolean: true, allowNumber: true }],
        'typescript/return-await': ['error', 'in-try-catch'],
        'typescript/switch-exhaustiveness-check': 'error',
        'typescript/unbound-method': ['error', { ignoreStatic: true }],
        'typescript/use-unknown-in-catch-callback-variable': 'error'
      }
    },
    {
      // Here and not in `recommended`: this preset comes later, so its `error` would win.
      files: SPEC_FILES,
      rules: {
        'typescript/no-unsafe-class-instance-assignment': 'off',
        'typescript/unbound-method': 'off'
      }
    },
    {
      files: TEST_DOUBLE_FILES,
      rules: {
        'typescript/no-unsafe-class-instance-assignment': 'off'
      }
    }
  ]
};
