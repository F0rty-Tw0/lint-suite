## 2.0.1 (2026-12-20)

### 🧱 Updated Dependencies

- Updated eslint-arrow-fits-line to 2.0.1
- Updated eslint-chain-fits-line to 2.0.1
- Updated eslint-chain-receiver-name to 2.0.1
- Updated eslint-explicit-accessibility to 2.0.1
- Updated eslint-max-condition-operands to 2.0.1
- Updated eslint-modular-boundaries to 2.0.1
- Updated eslint-no-call-in-condition to 2.0.1
- Updated eslint-no-grouped-condition to 2.0.1
- Updated eslint-no-inline-object-types to 2.0.1
- Updated eslint-no-inline-return-object to 2.0.1
- Updated eslint-no-nested-object-value to 2.0.1
- Updated eslint-no-spread-expression to 2.0.1
- Updated eslint-no-weak-optional-expect to 1.0.1
- Updated eslint-one-line-guard to 2.0.1
- Updated eslint-readonly-type-properties to 2.0.1
- Updated eslint-ternary-branch-shape to 2.0.1
- Updated eslint-test-file-shape to 2.0.1
- Updated eslint-type-placement to 2.0.1
- Updated eslint-util-purity to 2.0.1
- Updated eslint-no-unused-angular-fields to 2.0.1
- Updated lint-suite to 4.0.1

# 2.0.0 (2026-12-19)

### 🚀 Features

- ⚠️  **lint-suite:** 💥 enable no-weak-optional-expect in the vitest presets ([dca2076](https://github.com/F0rty-Tw0/lint-suite/commit/dca2076))
- ⚠️  **lint-suite:** 💥 report vague disable comments and weak test checks ([14fc364](https://github.com/F0rty-Tw0/lint-suite/commit/14fc364))
- ⚠️  **lint-suite:** 💥 require expect.poll() to be awaited ([6ecf934](https://github.com/F0rty-Tw0/lint-suite/commit/6ecf934))
- ⚠️  **lint-suite:** 💥 enable three more rules in angularTemplate ([9a609c5](https://github.com/F0rty-Tw0/lint-suite/commit/9a609c5))
- ⚠️  **lint-suite:** 💥 report the global document in Angular classes ([85a6ef4](https://github.com/F0rty-Tw0/lint-suite/commit/85a6ef4))
- ⚠️  **lint-suite:** 💥 enable five more typed rules and no-self-package-import in typescript ([ad0612f](https://github.com/F0rty-Tw0/lint-suite/commit/ad0612f))
- ⚠️  **lint-suite:** 💥 enable five more ESLint core rules in base ([7b1917b](https://github.com/F0rty-Tw0/lint-suite/commit/7b1917b))
- **lint-suite:** ✨ warn about the use of deprecated APIs ([d431a36](https://github.com/F0rty-Tw0/lint-suite/commit/d431a36))
- ⚠️  **lint-suite:** 💥 replace the core max-len and spaced-comment rules with the Stylistic ones ([244db18](https://github.com/F0rty-Tw0/lint-suite/commit/244db18))
- ⚠️  **oxlint-config:** 💥 enable the same ten rules in typescriptTypeAware ([dc605a0](https://github.com/F0rty-Tw0/lint-suite/commit/dc605a0))
- **oxlint-config:** ✨ allow an explicit standalone: true ([f14b1bd](https://github.com/F0rty-Tw0/lint-suite/commit/f14b1bd))
- **oxlint-config:** ✨ require static values in Storybook meta ([2fa517e](https://github.com/F0rty-Tw0/lint-suite/commit/2fa517e))
- **oxlint-config:** ✨ warn when a JavaScript module imports itself ([069ce8c](https://github.com/F0rty-Tw0/lint-suite/commit/069ce8c))

### 🩹 Fixes

- **oxlint-config:** 🐛 match the ESLint preset for two type-aware rules ([39119f1](https://github.com/F0rty-Tw0/lint-suite/commit/39119f1))
- **lint-suite:** 🐛 allow plain object mocks of a class in mock and spec utility files ([991de01](https://github.com/F0rty-Tw0/lint-suite/commit/991de01))
- **oxlint-config:** 🐛 accept lint-suite 4 as a peer ([f68f8fb](https://github.com/F0rty-Tw0/lint-suite/commit/f68f8fb))

### ⚠️  Breaking Changes

- **lint-suite:** 💥 enable no-weak-optional-expect in the vitest presets  ([dca2076](https://github.com/F0rty-Tw0/lint-suite/commit/dca2076))
  existing tests may get new errors.
- **lint-suite:** 💥 report vague disable comments and weak test checks  ([14fc364](https://github.com/F0rty-Tw0/lint-suite/commit/14fc364))
  existing code may get new errors.
- **lint-suite:** 💥 require expect.poll() to be awaited  ([6ecf934](https://github.com/F0rty-Tw0/lint-suite/commit/6ecf934))
  existing code may get new errors.
- **lint-suite:** 💥 enable three more rules in angularTemplate  ([9a609c5](https://github.com/F0rty-Tw0/lint-suite/commit/9a609c5))
  existing code may get new errors.
- **lint-suite:** 💥 report the global document in Angular classes  ([85a6ef4](https://github.com/F0rty-Tw0/lint-suite/commit/85a6ef4))
  existing code may get new errors.
- **lint-suite:** 💥 enable five more typed rules and no-self-package-import in typescript  ([ad0612f](https://github.com/F0rty-Tw0/lint-suite/commit/ad0612f))
  existing code may get new errors.
- **lint-suite:** 💥 enable five more ESLint core rules in base  ([7b1917b](https://github.com/F0rty-Tw0/lint-suite/commit/7b1917b))
  existing code may get new errors.
- **lint-suite:** 💥 replace the core max-len and spaced-comment rules with the Stylistic ones  ([244db18](https://github.com/F0rty-Tw0/lint-suite/commit/244db18))
  rename max-len to @stylistic/max-len and spaced-comment to @stylistic/spaced-comment in overrides and eslint-disable comments.
- **oxlint-config:** 💥 enable the same ten rules in typescriptTypeAware  ([dc605a0](https://github.com/F0rty-Tw0/lint-suite/commit/dc605a0))
  existing code may get new errors.

### 🧱 Updated Dependencies

- Updated eslint-arrow-fits-line to 2.0.0
- Updated eslint-chain-fits-line to 2.0.0
- Updated eslint-chain-receiver-name to 2.0.0
- Updated eslint-explicit-accessibility to 2.0.0
- Updated eslint-max-condition-operands to 2.0.0
- Updated eslint-modular-boundaries to 2.0.0
- Updated eslint-no-call-in-condition to 2.0.0
- Updated eslint-no-grouped-condition to 2.0.0
- Updated eslint-no-inline-object-types to 2.0.0
- Updated eslint-no-inline-return-object to 2.0.0
- Updated eslint-no-nested-object-value to 2.0.0
- Updated eslint-no-spread-expression to 2.0.0
- Updated eslint-no-weak-optional-expect to 1.0.0
- Updated eslint-one-line-guard to 2.0.0
- Updated eslint-readonly-type-properties to 2.0.0
- Updated eslint-ternary-branch-shape to 2.0.0
- Updated eslint-test-file-shape to 2.0.0
- Updated eslint-type-placement to 2.0.0
- Updated eslint-util-purity to 2.0.0
- Updated eslint-no-unused-angular-fields to 2.0.0
- Updated lint-suite to 4.0.0

### ❤️ Thank You

- F0rty-Tw0

## 1.0.5 (2026-12-15)

### 🩹 Fixes

- **oxlint-config:** 🐛 apply the action-file rules to *.actions.ts ([e1d1454](https://github.com/F0rty-Tw0/lint-suite/commit/e1d1454))
- **oxlint-config:** 🐛 allow NGXS action namespaces in action files ([ce989f8](https://github.com/F0rty-Tw0/lint-suite/commit/ce989f8))

### 🧱 Updated Dependencies

- Updated eslint-arrow-fits-line to 1.0.4
- Updated eslint-chain-fits-line to 1.0.4
- Updated eslint-chain-receiver-name to 1.0.4
- Updated eslint-explicit-accessibility to 1.0.4
- Updated eslint-max-condition-operands to 1.0.4
- Updated eslint-modular-boundaries to 1.0.4
- Updated eslint-no-call-in-condition to 1.0.4
- Updated eslint-no-grouped-condition to 1.0.4
- Updated eslint-no-inline-object-types to 1.0.4
- Updated eslint-no-inline-return-object to 1.0.4
- Updated eslint-no-nested-object-value to 1.0.4
- Updated eslint-no-spread-expression to 1.0.4
- Updated eslint-one-line-guard to 1.0.4
- Updated eslint-readonly-type-properties to 1.0.4
- Updated eslint-ternary-branch-shape to 1.0.4
- Updated eslint-test-file-shape to 1.0.4
- Updated eslint-type-placement to 1.0.4
- Updated eslint-util-purity to 1.0.4
- Updated eslint-no-unused-angular-fields to 1.0.4
- Updated lint-suite to 3.0.4

### ❤️ Thank You

- F0rty-Tw0

## 1.0.4 (2026-12-15)

### 🧱 Updated Dependencies

- Updated eslint-arrow-fits-line to 1.0.3
- Updated eslint-chain-fits-line to 1.0.3
- Updated eslint-chain-receiver-name to 1.0.3
- Updated eslint-explicit-accessibility to 1.0.3
- Updated eslint-max-condition-operands to 1.0.3
- Updated eslint-modular-boundaries to 1.0.3
- Updated eslint-no-call-in-condition to 1.0.3
- Updated eslint-no-grouped-condition to 1.0.3
- Updated eslint-no-inline-object-types to 1.0.3
- Updated eslint-no-inline-return-object to 1.0.3
- Updated eslint-no-nested-object-value to 1.0.3
- Updated eslint-no-spread-expression to 1.0.3
- Updated eslint-one-line-guard to 1.0.3
- Updated eslint-readonly-type-properties to 1.0.3
- Updated eslint-ternary-branch-shape to 1.0.3
- Updated eslint-test-file-shape to 1.0.3
- Updated eslint-type-placement to 1.0.3
- Updated eslint-util-purity to 1.0.3
- Updated eslint-no-unused-angular-fields to 1.0.3
- Updated lint-suite to 3.0.3

## 1.0.3 (2026-10-25)

This was a version bump only for oxlint-config to align it with other projects, there were no code changes.

## 1.0.2 (2026-10-25)

### 🩹 Fixes

- **oxlint-config:** 🐛 keep the lint-suite-angular and no-call-in-condition registrations ([b79436b](https://github.com/F0rty-Tw0/lint-suite/commit/b79436b))
- **oxlint-config:** 🐛 leave no-call-in-condition and no-unused-angular-fields to ESLint ([c15d81a](https://github.com/F0rty-Tw0/lint-suite/commit/c15d81a))

### 🧱 Updated Dependencies

- Updated eslint-arrow-fits-line to 1.0.2
- Updated eslint-chain-fits-line to 1.0.2
- Updated eslint-chain-receiver-name to 1.0.2
- Updated eslint-explicit-accessibility to 1.0.2
- Updated eslint-max-condition-operands to 1.0.2
- Updated eslint-modular-boundaries to 1.0.2
- Updated eslint-no-call-in-condition to 1.0.2
- Updated eslint-no-grouped-condition to 1.0.2
- Updated eslint-no-inline-object-types to 1.0.2
- Updated eslint-no-inline-return-object to 1.0.2
- Updated eslint-no-nested-object-value to 1.0.2
- Updated eslint-no-spread-expression to 1.0.2
- Updated eslint-one-line-guard to 1.0.2
- Updated eslint-readonly-type-properties to 1.0.2
- Updated eslint-ternary-branch-shape to 1.0.2
- Updated eslint-test-file-shape to 1.0.2
- Updated eslint-type-placement to 1.0.2
- Updated eslint-util-purity to 1.0.2
- Updated eslint-no-unused-angular-fields to 1.0.2
- Updated lint-suite to 3.0.2

### ❤️ Thank You

- Artiom Tofan

## 1.0.1 (2026-10-24)

### 🚀 Features

- **oxlint-config:** ✨ add eslint-missing presets with only the lint-suite rules oxlint does not run ([ce0af42](https://github.com/F0rty-Tw0/lint-suite/commit/ce0af42))
- **oxlint-config:** ✨ add @lint-suite/oxlint-config ([7818953](https://github.com/F0rty-Tw0/lint-suite/commit/7818953))

### 🩹 Fixes

- **oxlint-config:** 🐛 keep minified files ignored when ignorePatterns re-includes them ([9618c49](https://github.com/F0rty-Tw0/lint-suite/commit/9618c49))
- **oxlint-config:** 🐛 keep ESLint rules on for minified files oxlint never lints ([10196a9](https://github.com/F0rty-Tw0/lint-suite/commit/10196a9))

### 🧱 Updated Dependencies

- Updated eslint-arrow-fits-line to 1.0.1
- Updated eslint-chain-fits-line to 1.0.1
- Updated eslint-chain-receiver-name to 1.0.1
- Updated eslint-explicit-accessibility to 1.0.1
- Updated eslint-max-condition-operands to 1.0.1
- Updated eslint-modular-boundaries to 1.0.1
- Updated eslint-no-call-in-condition to 1.0.1
- Updated eslint-no-grouped-condition to 1.0.1
- Updated eslint-no-inline-object-types to 1.0.1
- Updated eslint-no-inline-return-object to 1.0.1
- Updated eslint-no-nested-object-value to 1.0.1
- Updated eslint-no-spread-expression to 1.0.1
- Updated eslint-one-line-guard to 1.0.1
- Updated eslint-readonly-type-properties to 1.0.1
- Updated eslint-ternary-branch-shape to 1.0.1
- Updated eslint-test-file-shape to 1.0.1
- Updated eslint-type-placement to 1.0.1
- Updated eslint-util-purity to 1.0.1
- Updated eslint-no-unused-angular-fields to 1.0.1
- Updated lint-suite to 3.0.1

### ❤️ Thank You

- Artiom Tofan

# Changelog

## 1.0.0

- Initial package skeleton.
