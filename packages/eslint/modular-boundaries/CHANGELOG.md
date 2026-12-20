## 2.0.1 (2026-12-20)

### 🩹 Fixes

- **modular-boundaries:** 🐛 treat a config file under `src` as app code ([7c9eb16](https://github.com/F0rty-Tw0/lint-suite/commit/7c9eb16))

### ❤️ Thank You

- F0rty-Tw0

# 2.0.0 (2026-12-19)

### 🚀 Features

- **eslint-modular-boundaries:** ✨ count the imports of bundled private packages as used ([fd566b7](https://github.com/F0rty-Tw0/lint-suite/commit/fd566b7))

### ❤️ Thank You

- F0rty-Tw0

## 1.0.4 (2026-12-15)

This was a version bump only for eslint-modular-boundaries to align it with other projects, there were no code changes.

## 1.0.3 (2026-12-15)

### 🚀 Features

- **modular-boundaries:** ✨ offer unused dependency removal as a suggestion ([00f3333](https://github.com/F0rty-Tw0/lint-suite/commit/00f3333))
- **modular-boundaries:** ✨ count resolved package literals as dependency uses ([370bee9](https://github.com/F0rty-Tw0/lint-suite/commit/370bee9))
- **modular-boundaries:** ✨ extract literal import.meta.resolve and require.resolve specifiers ([901cb23](https://github.com/F0rty-Tw0/lint-suite/commit/901cb23))
- **modular-boundaries:** ✨ report version mismatches, missing catalog entries and ranges a catalog covers ([25fa255](https://github.com/F0rty-Tw0/lint-suite/commit/25fa255))
- **modular-boundaries:** ✨ run the missing and unused checks on project package.json files ([ff40ddc](https://github.com/F0rty-Tw0/lint-suite/commit/ff40ddc))
- **modular-boundaries:** ✨ report and remove dependencies a project never imports ([2b12780](https://github.com/F0rty-Tw0/lint-suite/commit/2b12780))
- **modular-boundaries:** ✨ report and insert dependencies a project imports but does not declare ([3701498](https://github.com/F0rty-Tw0/lint-suite/commit/3701498))
- **modular-boundaries:** ✨ match ignored dependency names and test or config importers ([b03662e](https://github.com/F0rty-Tw0/lint-suite/commit/b03662e))
- **modular-boundaries:** ✨ insert and remove package.json members keeping their layout ([1ecc004](https://github.com/F0rty-Tw0/lint-suite/commit/1ecc004))
- **modular-boundaries:** ✨ look up installed package versions per workspace model ([7ddc624](https://github.com/F0rty-Tw0/lint-suite/commit/7ddc624))
- **modular-boundaries:** ✨ read pnpm catalogs into the workspace model's read set ([5e1ff40](https://github.com/F0rty-Tw0/lint-suite/commit/5e1ff40))
- **modular-boundaries:** ✨ list the dependency entries a package.json declares ([05eba70](https://github.com/F0rty-Tw0/lint-suite/commit/05eba70))
- **modular-boundaries:** ✨ choose the pnpm catalog a dependency should reference ([8d88ab0](https://github.com/F0rty-Tw0/lint-suite/commit/8d88ab0))
- **modular-boundaries:** ✨ classify package.json dependency specs by kind ([7ac60b4](https://github.com/F0rty-Tw0/lint-suite/commit/7ac60b4))
- **modular-boundaries:** ✨ map the packages each project's sources import ([200b238](https://github.com/F0rty-Tw0/lint-suite/commit/200b238))
- **modular-boundaries:** ✨ add the dependency-checks rule shell for project package.json files ([3e74e8d](https://github.com/F0rty-Tw0/lint-suite/commit/3e74e8d))

### 🩹 Fixes

- **modular-boundaries:** 🐛 count optional-chained resolve calls as uses ([005c644](https://github.com/F0rty-Tw0/lint-suite/commit/005c644))
- **modular-boundaries:** 🐛 treat an installed version that is not semver as unknown ([6e7e757](https://github.com/F0rty-Tw0/lint-suite/commit/6e7e757))
- **modular-boundaries:** 🐛 accept an installed prerelease that a range covers ([582fe30](https://github.com/F0rty-Tw0/lint-suite/commit/582fe30))
- **modular-boundaries:** 🐛 count only real resolve calls, not text in strings or comments ([ce0ea22](https://github.com/F0rty-Tw0/lint-suite/commit/ce0ea22))

### 🔥 Performance

- **modular-boundaries:** ⚡️ parse only files with a real resolve call ([54c1ab8](https://github.com/F0rty-Tw0/lint-suite/commit/54c1ab8))

### ❤️ Thank You

- F0rty-Tw0

## 1.0.2 (2026-10-25)

This was a version bump only for eslint-modular-boundaries to align it with other projects, there were no code changes.

## 1.0.1 (2026-10-24)

### 🩹 Fixes

- **modular-boundaries:** 🐛 check JSON configs and drive-letter imports on Windows ([d9fbbdc](https://github.com/F0rty-Tw0/lint-suite/commit/d9fbbdc))

### ❤️ Thank You

- Artiom Tofan

# Changelog

## 1.0.0

- Initial release of `@lint-suite/eslint-plugin-modular-boundaries`.
