import type { OxlintConfig } from 'oxlint';

import { TS_FILES } from '../common/file-globs.const.ts';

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
 * - `typescript/no-confusing-void-expression`: void-typed expressions only in statement position; arrow shorthand and the
 *   `void` operator are allowed.
 * - `typescript/no-floating-promises`: handle every promise; `void promise` marks one as deliberately ignored.
 * - `typescript/no-generated-empty-object-type`: no type operations that resolve to the empty object type `{}`.
 * - `typescript/no-misused-promises` (warn): no promises where they are not handled, such as conditions or void callbacks.
 * - `typescript/no-unnecessary-condition`: no conditions whose type is always truthy or always falsy (oxlint nursery).
 * - `typescript/no-unsafe-argument`: do not pass an `any` value as an argument.
 * - `typescript/no-unsafe-assignment`: do not assign an `any` value to variables or properties.
 * - `typescript/no-unsafe-call`: do not call an `any` value.
 * - `typescript/no-unsafe-member-access`: do not access members of an `any` value.
 * - `typescript/no-unsafe-return`: do not return an `any` value from a function.
 * - `typescript/only-throw-error`: throw only `Error` objects; `any` and `unknown` values pass.
 * - `typescript/prefer-find`: use `.find()` instead of `.filter()` followed by `[0]`.
 * - `typescript/prefer-includes`: use `.includes()` instead of comparing `.indexOf()` with `-1`.
 * - `typescript/prefer-nullish-coalescing`: use `??` instead of `||` for nullish defaults.
 * - `typescript/prefer-optional-chain`: use `?.` instead of chained `&&` checks (oxlint nursery).
 * - `typescript/prefer-readonly`: private members never reassigned outside the constructor must be `readonly`.
 * - `typescript/prefer-regexp-exec`: use `RegExp#exec` instead of `String#match` when there is no global flag.
 * - `typescript/prefer-string-starts-ends-with`: use `startsWith` and `endsWith` instead of index or regex checks.
 * - `typescript/promise-function-async`: functions that return a promise must be `async`.
 * - `typescript/require-await`: `async` functions must `await` something or return a promise.
 * - `typescript/restrict-plus-operands`: no `+` on objects and other invalid operands; mixing strings, numbers,
 *   booleans and nullish values is allowed.
 * - `typescript/restrict-template-expressions`: no objects, arrays or `unknown` values in template literals; `null`,
 *   `undefined`, `any`, `RegExp`, `Error`, `URL` and `URLSearchParams` values are allowed.
 * - `typescript/return-await`: `return await` inside `try` / `catch`, a plain `return` elsewhere.
 * - `typescript/switch-exhaustiveness-check`: a `switch` over a union must handle every member.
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
        'typescript/no-confusing-void-expression': [
          'error',
          { ignoreArrowShorthand: true, ignoreVoidOperator: true }
        ],
        'typescript/no-floating-promises': ['error', { ignoreVoid: true }],
        'typescript/no-generated-empty-object-type': 'error',
        'typescript/no-misused-promises': 'warn',
        'typescript/no-unnecessary-condition': 'error',
        'typescript/no-unsafe-argument': 'error',
        'typescript/no-unsafe-assignment': 'error',
        'typescript/no-unsafe-call': 'error',
        'typescript/no-unsafe-member-access': 'error',
        'typescript/no-unsafe-return': 'error',
        'typescript/only-throw-error': 'error',
        'typescript/prefer-find': 'error',
        'typescript/prefer-includes': 'error',
        'typescript/prefer-nullish-coalescing': 'error',
        'typescript/prefer-optional-chain': 'error',
        'typescript/prefer-readonly': 'error',
        'typescript/prefer-regexp-exec': 'error',
        'typescript/prefer-string-starts-ends-with': 'error',
        'typescript/promise-function-async': 'error',
        'typescript/require-await': 'error',
        'typescript/restrict-plus-operands': 'error',
        'typescript/restrict-template-expressions': [
          'error',
          { allowBoolean: true, allowNumber: true }
        ],
        'typescript/return-await': ['error', 'in-try-catch'],
        'typescript/switch-exhaustiveness-check': 'error'
      }
    }
  ]
};
