## 2.3.1 (2026-12-31)

This was a version bump only for eslint-modular-boundaries to align it with other projects, there were no code changes.

## 2.3.0 (2026-12-29)

This was a version bump only for eslint-modular-boundaries to align it with other projects, there were no code changes.

## 2.2.0 (2026-12-28)

This was a version bump only for eslint-modular-boundaries to align it with other projects, there were no code changes.

## 2.1.0 (2026-12-27)

### 🚀 Features

- ⚠️  **lint-suite:** 💥 add a fastify preset and repair rules that skip code ([#64](https://github.com/F0rty-Tw0/lint-suite/pull/64))

### 🩹 Fixes

- **modular-boundaries:** 🐛 do not read a method named `require` as an import ([7ee5f30](https://github.com/F0rty-Tw0/lint-suite/commit/7ee5f30))

### ⚠️  Breaking Changes

- **lint-suite:** 💥 add a fastify preset and repair rules that skip code  ([#64](https://github.com/F0rty-Tw0/lint-suite/pull/64))
  existing code will get new errors. The presets `boundaries`, `angular` and `vitest` now set shared rules such as `no-restricted-syntax`; an own entry for one of them replaces the list, so repeat the entries you want to keep.
  - `util-purity`: files below `utils/` that are not named `*.util.ts`, impure code at any depth below `utils/`, `timer`, `interval` and `animationFrames` from `rxjs`, the timers from `node:timers`, and a renamed `inject`.
  - `type-placement`: a `const`, `let`, `function`, `class` or `enum` at the top level of any `*.type.ts` file, also in `state.type.ts` and without `export`.
  - `no-unused-exports`: an inner `index.ts` that no file imports, and the names behind it that no file imports.
  - `modular-boundaries`: a project tag that looks like a typo of a known tag; an import through a `paths` alias into a workspace package that the package.json does not declare; a project tagged `type:*` or `layer:*` that imports a project without a matching tag.
  - `boundaries`, layers: layer errors that only a run in the workspace root showed; production code that imports from `test`; an `index.ts` that exports a stub, a mock or anything below `test`; an import from a `config` folder in `ui`, `utils` or `common`.
  - `boundaries`, slices and files: a feature slice that imports another slice or `shell/`; a file outside the layer folder of its kind, such as a `.guard.ts` file outside `feature/` (set the `kinds` option to change the map).
  - `boundaries`, the outside world: `HttpClient`, `fetch` and the file, HTTP and SQLite modules of Node in `feature/`, `domain-logic/`, `ui/`, `utils/` and `common/`; move the call to `data-access/`. `process.env`, and `env` from `node:process`, in the layer folders; read it in a `*.schema.ts` or `config/` file and pass the parsed value in.
  - `boundaries` registers the plugin `@typescript-eslint`. Without `recommended` and next to another copy of that plugin, ESLint stops with "Cannot redefine plugin"; install one version of typescript-eslint.
  - `typescript`: type assertions other than `as const` in specs, e2e tests, stories, stubs and mocks; `void firstValueFrom(...)` and `void lastValueFrom(...)`; comments that hold code.
  - `angularTemplate` and `stylelint`: comments that hold code, and stylesheets with only comments.
  - `vitest`: a test whose last statement only checks that a value exists, `expect` inside a `subscribe` or `addEventListener` callback, and chained TestBed overrides. Enums and namespaces are reported in tests even without `typescript`.
  - `angular`: `window`, `navigator`, `sessionStorage`, `matchMedia`, `requestAnimationFrame`, `CSS` and the three observers outside tests, workers and `main.ts`; a `handleError` parameter that is not `unknown`, also as an arrow function field; an input, output or model after another field; a field after the constructor; a route guard or resolver type outside `feature/`, in `src/app/` and in the other layer folders below `src/`.
  - `angular`, app files: a function at the top level of a `*.routes.ts` file with a route table; a fixed `developmentMode` of NGXS or `disabled` of its devtools plugin (use `isDevMode()`); below `src/app/`, an import from the `feature/` or root barrel, and `process.env` outside `*.schema.ts` and `config/`.
  - `@lint-suite/oxlint-config` mirrors these rules where Oxlint can."
  M	README.md
  M	docs/rules/README.md
  M	docs/rules/angular-template.md
  M	docs/rules/angular.md
  M	docs/rules/boundaries.md
  A	docs/rules/fastify.md
  M	docs/rules/stylelint.md
  M	docs/rules/typescript.md
  M	docs/rules/vitest.md
  M	docs/specs/2026-10-15-oxlint-config-design.md
  M	nx.json
  A	packages/eslint/fetch-needs-signal/CHANGELOG.md
  A	packages/eslint/fetch-needs-signal/LICENSE
  A	packages/eslint/fetch-needs-signal/README.md
  A	packages/eslint/fetch-needs-signal/eslint.config.ts
  A	packages/eslint/fetch-needs-signal/package.json
  A	packages/eslint/fetch-needs-signal/src/index.ts
  A	packages/eslint/fetch-needs-signal/src/rule/common/constant.type.ts
  A	packages/eslint/fetch-needs-signal/src/rule/common/signal-state.type.ts
  A	packages/eslint/fetch-needs-signal/src/rule/fetch-needs-signal.spec.ts
  A	packages/eslint/fetch-needs-signal/src/rule/fetch-needs-signal.ts
  A	packages/eslint/fetch-needs-signal/src/rule/utils/constant.util.ts
  A	packages/eslint/fetch-needs-signal/src/rule/utils/global-fetch.util.ts
  A	packages/eslint/fetch-needs-signal/src/rule/utils/last-name.util.ts
  A	packages/eslint/fetch-needs-signal/src/rule/utils/new-request.util.ts
  A	packages/eslint/fetch-needs-signal/src/rule/utils/signal-state.util.ts
  A	packages/eslint/fetch-needs-signal/src/rule/utils/type-wrapper.util.ts
  A	packages/eslint/fetch-needs-signal/src/rule/utils/url-input.util.ts
  A	packages/eslint/fetch-needs-signal/tsconfig.json
  A	packages/eslint/fetch-needs-signal/tsconfig.lib.json
  A	packages/eslint/fetch-needs-signal/tsconfig.spec.json
  A	packages/eslint/fetch-needs-signal/vitest.config.ts
  A	packages/eslint/file-kind-placement/CHANGELOG.md
  A	packages/eslint/file-kind-placement/LICENSE
  A	packages/eslint/file-kind-placement/README.md
  A	packages/eslint/file-kind-placement/eslint.config.ts
  A	packages/eslint/file-kind-placement/package.json
  A	packages/eslint/file-kind-placement/src/index.ts
  A	packages/eslint/file-kind-placement/src/rule/common/file-kind-placement.const.ts
  A	packages/eslint/file-kind-placement/src/rule/common/file-kind-placement.type.ts
  A	packages/eslint/file-kind-placement/src/rule/file-kind-placement.spec.ts
  A	packages/eslint/file-kind-placement/src/rule/file-kind-placement.ts
  A	packages/eslint/file-kind-placement/src/rule/utils/file-kind.util.ts
  A	packages/eslint/file-kind-placement/tsconfig.json
  A	packages/eslint/file-kind-placement/tsconfig.lib.json
  A	packages/eslint/file-kind-placement/tsconfig.spec.json
  A	packages/eslint/file-kind-placement/vitest.config.ts
  M	packages/eslint/modular-boundaries/README.md
  M	packages/eslint/modular-boundaries/src/rule/check-edge.spec.ts
  M	packages/eslint/modular-boundaries/src/rule/check-edge.ts
  M	packages/eslint/modular-boundaries/src/rule/common/modular-boundaries.const.ts
  M	packages/eslint/modular-boundaries/src/rule/common/modular-boundaries.type.ts
  M	packages/eslint/modular-boundaries/src/rule/dependency-checks-missing.spec.ts
  M	packages/eslint/modular-boundaries/src/rule/dependency-checks-unused.spec.ts
  M	packages/eslint/modular-boundaries/src/rule/dependency-checks.targets.spec.ts
  M	packages/eslint/modular-boundaries/src/rule/load-constraints.ts
  M	packages/eslint/modular-boundaries/src/rule/modular-boundaries.dependencies.spec.ts
  M	packages/eslint/modular-boundaries/src/rule/modular-boundaries.tags.spec.ts
  M	packages/eslint/modular-boundaries/src/rule/modular-boundaries.ts
  M	packages/eslint/modular-boundaries/src/rule/test/utils/check-edge.spec.util.ts
  M	packages/eslint/modular-boundaries/src/rule/used-packages.spec.ts
  M	packages/eslint/modular-boundaries/src/rule/used-packages.ts
  M	packages/eslint/modular-boundaries/src/rule/utils/external-imports.util.ts
  A	packages/eslint/modular-boundaries/src/rule/utils/mistyped-tags.util.spec.ts
  A	packages/eslint/modular-boundaries/src/rule/utils/mistyped-tags.util.ts
  M	packages/eslint/modular-boundaries/src/rule/utils/resolve-target.util.ts
  M	packages/eslint/modular-boundaries/src/rule/utils/used-package-name.util.spec.ts
  M	packages/eslint/modular-boundaries/src/rule/utils/used-package-name.util.ts
  A	packages/eslint/no-action-in-it/CHANGELOG.md
  A	packages/eslint/no-action-in-it/LICENSE
  A	packages/eslint/no-action-in-it/README.md
  A	packages/eslint/no-action-in-it/eslint.config.ts
  A	packages/eslint/no-action-in-it/package.json
  A	packages/eslint/no-action-in-it/src/index.ts
  A	packages/eslint/no-action-in-it/src/rule/common/no-action-in-it.const.ts
  A	packages/eslint/no-action-in-it/src/rule/common/no-action-in-it.type.ts
  A	packages/eslint/no-action-in-it/src/rule/no-action-in-it.spec.ts
  A	packages/eslint/no-action-in-it/src/rule/no-action-in-it.ts
  A	packages/eslint/no-action-in-it/src/rule/utils/action.util.ts
  A	packages/eslint/no-action-in-it/src/rule/utils/assertion.util.ts
  A	packages/eslint/no-action-in-it/src/rule/utils/call-chain.util.ts
  A	packages/eslint/no-action-in-it/src/rule/utils/context-names.util.ts
  A	packages/eslint/no-action-in-it/src/rule/utils/test-callback.util.ts
  A	packages/eslint/no-action-in-it/tsconfig.json
  A	packages/eslint/no-action-in-it/tsconfig.lib.json
  A	packages/eslint/no-action-in-it/tsconfig.spec.json
  A	packages/eslint/no-action-in-it/vitest.config.ts
  A	packages/eslint/no-commented-out-code/CHANGELOG.md
  A	packages/eslint/no-commented-out-code/LICENSE
  A	packages/eslint/no-commented-out-code/README.md
  A	packages/eslint/no-commented-out-code/eslint.config.ts
  A	packages/eslint/no-commented-out-code/package.json
  A	packages/eslint/no-commented-out-code/src/index.ts
  A	packages/eslint/no-commented-out-code/src/rule/common/no-commented-out-code.type.ts
  A	packages/eslint/no-commented-out-code/src/rule/no-commented-out-code.spec.ts
  A	packages/eslint/no-commented-out-code/src/rule/no-commented-out-code.template.spec.ts
  A	packages/eslint/no-commented-out-code/src/rule/no-commented-out-code.ts
  A	packages/eslint/no-commented-out-code/src/rule/test/utils/rule-under-test.spec.util.ts
  A	packages/eslint/no-commented-out-code/src/rule/utils/comment-group.util.ts
  A	packages/eslint/no-commented-out-code/src/rule/utils/script-code.util.ts
  A	packages/eslint/no-commented-out-code/src/rule/utils/template-code.util.ts
  A	packages/eslint/no-commented-out-code/tsconfig.json
  A	packages/eslint/no-commented-out-code/tsconfig.lib.json
  A	packages/eslint/no-commented-out-code/tsconfig.spec.json
  A	packages/eslint/no-commented-out-code/vitest.config.ts
  A	packages/eslint/no-cross-slice-import/CHANGELOG.md
  A	packages/eslint/no-cross-slice-import/LICENSE
  A	packages/eslint/no-cross-slice-import/README.md
  A	packages/eslint/no-cross-slice-import/eslint.config.ts
  A	packages/eslint/no-cross-slice-import/package.json
  A	packages/eslint/no-cross-slice-import/src/index.ts
  A	packages/eslint/no-cross-slice-import/src/rule/common/no-cross-slice-import.const.ts
  A	packages/eslint/no-cross-slice-import/src/rule/common/no-cross-slice-import.type.ts
  A	packages/eslint/no-cross-slice-import/src/rule/no-cross-slice-import.spec.ts
  A	packages/eslint/no-cross-slice-import/src/rule/no-cross-slice-import.ts
  A	packages/eslint/no-cross-slice-import/src/rule/slice-folders.spec.ts
  A	packages/eslint/no-cross-slice-import/src/rule/slice-folders.ts
  A	packages/eslint/no-cross-slice-import/src/rule/test/fixtures/layers/src/app/feature/page.ts
  A	packages/eslint/no-cross-slice-import/src/rule/test/fixtures/layers/src/feature/ui/order-list.ts
  A	packages/eslint/no-cross-slice-import/src/rule/test/fixtures/layers/src/i18n/data-access/locale.ts
  A	packages/eslint/no-cross-slice-import/src/rule/test/fixtures/layers/src/ui/feature/pager.ts
  A	packages/eslint/no-cross-slice-import/src/rule/test/fixtures/server/src/books.ts
  A	packages/eslint/no-cross-slice-import/src/rule/test/fixtures/server/src/books/ui/book.ts
  A	packages/eslint/no-cross-slice-import/src/rule/test/fixtures/server/src/configs/server.config.ts
  A	packages/eslint/no-cross-slice-import/src/rule/test/fixtures/server/src/e2e/ui/page.ts
  A	packages/eslint/no-cross-slice-import/src/rule/test/fixtures/server/src/formats/date.ts
  A	packages/eslint/no-cross-slice-import/src/rule/test/fixtures/server/src/orders/feature/orders.routes.ts
  A	packages/eslint/no-cross-slice-import/src/rule/test/fixtures/server/src/orders/index.ts
  A	packages/eslint/no-cross-slice-import/src/rule/test/fixtures/server/src/shell/server.ts
  A	packages/eslint/no-cross-slice-import/src/rule/test/fixtures/server/src/tests/ui/page.ts
  A	packages/eslint/no-cross-slice-import/src/rule/test/fixtures/server/src/users/data-access/users.db.ts
  A	packages/eslint/no-cross-slice-import/src/rule/test/fixtures/server/src/users/index.ts
  A	packages/eslint/no-cross-slice-import/src/rule/test/fixtures/single/src/orders/feature/orders.routes.ts
  A	packages/eslint/no-cross-slice-import/src/rule/test/fixtures/single/src/shell/server.ts
  A	packages/eslint/no-cross-slice-import/src/rule/test/fixtures/web/src/app/core/data-access/session.ts
  A	packages/eslint/no-cross-slice-import/src/rule/test/fixtures/web/src/app/orders/ui/order-card.ts
  A	packages/eslint/no-cross-slice-import/src/rule/test/fixtures/web/src/app/shared/ui/button.ts
  A	packages/eslint/no-cross-slice-import/src/rule/test/fixtures/web/src/app/users/domain-logic/user-name.ts
  A	packages/eslint/no-cross-slice-import/src/rule/test/utils/rule-under-test.spec.util.ts
  A	packages/eslint/no-cross-slice-import/src/rule/utils/slice-paths.util.spec.ts
  A	packages/eslint/no-cross-slice-import/src/rule/utils/slice-paths.util.ts
  A	packages/eslint/no-cross-slice-import/tsconfig.json
  A	packages/eslint/no-cross-slice-import/tsconfig.lib.json
  A	packages/eslint/no-cross-slice-import/tsconfig.spec.json
  A	packages/eslint/no-cross-slice-import/vitest.config.ts
  M	packages/eslint/no-unused-exports/README.md
  M	packages/eslint/no-unused-exports/src/rule/common/no-unused-exports.const.ts
  M	packages/eslint/no-unused-exports/src/rule/common/no-unused-exports.type.ts
  A	packages/eslint/no-unused-exports/src/rule/entry-points.ts
  M	packages/eslint/no-unused-exports/src/rule/export-index.ts
  M	packages/eslint/no-unused-exports/src/rule/no-unused-exports.ts
  M	packages/eslint/no-unused-exports/src/rule/package-entry-points.spec.ts
  M	packages/eslint/no-unused-exports/src/rule/package-entry-points.ts
  A	packages/eslint/no-unused-exports/src/rule/spec-edges.spec.ts
  A	packages/eslint/no-unused-exports/src/rule/spec-edges.ts
  A	packages/eslint/no-unused-exports/src/rule/utils/alias-barrels.util.spec.ts
  A	packages/eslint/no-unused-exports/src/rule/utils/alias-barrels.util.ts
  A	packages/eslint/no-unused-exports/src/rule/utils/manifest-targets.util.spec.ts
  A	packages/eslint/no-unused-exports/src/rule/utils/manifest-targets.util.ts
  M	packages/eslint/no-unused-exports/src/rule/utils/module-resolver.util.ts
  A	packages/eslint/no-unused-exports/src/rule/utils/source-targets.util.spec.ts
  A	packages/eslint/no-unused-exports/src/rule/utils/source-targets.util.ts
  A	packages/eslint/no-unused-exports/src/rule/utils/test-support.util.spec.ts
  A	packages/eslint/no-unused-exports/src/rule/utils/test-support.util.ts
  M	packages/eslint/type-placement/README.md
  M	packages/eslint/type-placement/src/index.ts
  M	packages/eslint/type-placement/src/rule/common/type-placement.const.ts
  M	packages/eslint/type-placement/src/rule/type-placement.spec.ts
  M	packages/eslint/type-placement/src/rule/type-placement.ts
  A	packages/eslint/type-placement/src/rule/type-placement.values.spec.ts
  A	packages/eslint/type-placement/src/rule/utils/runtime-value.util.ts
  M	packages/eslint/util-purity/README.md
  M	packages/eslint/util-purity/package.json
  M	packages/eslint/util-purity/src/index.ts
  M	packages/eslint/util-purity/src/rule/common/util-purity.const.ts
  M	packages/eslint/util-purity/src/rule/common/util-purity.type.ts
  A	packages/eslint/util-purity/src/rule/test/utils/util-workspace.spec.util.ts
  A	packages/eslint/util-purity/src/rule/util-purity.collections.spec.ts
  A	packages/eslint/util-purity/src/rule/util-purity.files.spec.ts
  M	packages/eslint/util-purity/src/rule/util-purity.globals.spec.ts
  M	packages/eslint/util-purity/src/rule/util-purity.spec.ts
  M	packages/eslint/util-purity/src/rule/util-purity.ts
  M	packages/eslint/util-purity/src/rule/utils/ambient-alias.util.spec.ts
  M	packages/eslint/util-purity/src/rule/utils/ambient-alias.util.ts
  A	packages/eslint/util-purity/src/rule/utils/constant-collection.util.spec.ts
  A	packages/eslint/util-purity/src/rule/utils/constant-collection.util.ts
  A	packages/eslint/util-purity/src/rule/utils/impure-callee.util.ts
  A	packages/eslint/util-purity/src/rule/utils/type-query.util.spec.ts
  A	packages/eslint/util-purity/src/rule/utils/type-query.util.ts
  M	packages/eslint/util-purity/src/rule/utils/util-file.util.spec.ts
  M	packages/eslint/util-purity/src/rule/utils/util-file.util.ts
  M	packages/lint-suite/README.md
  M	packages/lint-suite/RELEASE_NOTES.md
  M	packages/lint-suite/package.json
  A	packages/lint-suite/src/eslint.spec.ts
  M	packages/lint-suite/src/eslint.ts
  M	packages/lint-suite/src/lib/action-files.const.spec.ts
  A	packages/lint-suite/src/lib/angular-architecture.spec.ts
  A	packages/lint-suite/src/lib/angular-architecture.ts
  A	packages/lint-suite/src/lib/angular-barrels.ts
  M	packages/lint-suite/src/lib/angular-template.spec.ts
  M	packages/lint-suite/src/lib/angular-template.ts
  A	packages/lint-suite/src/lib/angular.restrictions.spec.ts
  M	packages/lint-suite/src/lib/angular.ts
  M	packages/lint-suite/src/lib/base-practices.spec.ts
  A	packages/lint-suite/src/lib/boundaries-layers.spec.ts
  A	packages/lint-suite/src/lib/boundaries-layers.ts
  A	packages/lint-suite/src/lib/boundaries.layers.spec.ts
  M	packages/lint-suite/src/lib/boundaries.spec.ts
  M	packages/lint-suite/src/lib/boundaries.ts
  A	packages/lint-suite/src/lib/common/restricted-import.type.ts
  A	packages/lint-suite/src/lib/fastify-restrictions.const.ts
  A	packages/lint-suite/src/lib/fastify.spec.ts
  A	packages/lint-suite/src/lib/fastify.ts
  M	packages/lint-suite/src/lib/javascript.spec.ts
  A	packages/lint-suite/src/lib/layer-restrictions.const.ts
  A	packages/lint-suite/src/lib/preset-entries.spec.ts
  A	packages/lint-suite/src/lib/restricted-lists.spec.ts
  D	packages/lint-suite/src/lib/restricted-syntax.const.ts
  A	packages/lint-suite/src/lib/test/common/layer-imports.const.ts
  A	packages/lint-suite/src/lib/test/common/layer-imports.type.ts
  A	packages/lint-suite/src/lib/test/common/typescript-files.const.ts
  A	packages/lint-suite/src/lib/test/utils/calculated-config.spec.util.ts
  A	packages/lint-suite/src/lib/test/utils/layer-workspace.spec.util.ts
  A	packages/lint-suite/src/lib/test/utils/restricted-entries.spec.util.ts
  A	packages/lint-suite/src/lib/test/utils/rule-ids-per-folder.spec.util.ts
  M	packages/lint-suite/src/lib/typescript-local-plugin.ts
  M	packages/lint-suite/src/lib/typescript-overrides.spec.ts
  M	packages/lint-suite/src/lib/typescript-overrides.ts
  M	packages/lint-suite/src/lib/typescript-recommended.spec.ts
  M	packages/lint-suite/src/lib/typescript-safety.spec.ts
  M	packages/lint-suite/src/lib/typescript-safety.ts
  M	packages/lint-suite/src/lib/typescript.ts
  A	packages/lint-suite/src/lib/utils/files-in-both.util.spec.ts
  A	packages/lint-suite/src/lib/utils/files-in-both.util.ts
  A	packages/lint-suite/src/lib/vitest.restrictions.spec.ts
  M	packages/lint-suite/src/lib/vitest.spec.ts
  M	packages/lint-suite/src/lib/vitest.ts
  M	packages/lint-suite/src/stylelint.spec.ts
  M	packages/lint-suite/src/stylelint.ts
  M	packages/oxlint/config/MISSING.md
  M	packages/oxlint/config/README.md
  M	packages/oxlint/config/package.json
  M	packages/oxlint/config/src/common/file-globs.const.ts
  M	packages/oxlint/config/src/common/js-plugin.const.ts
  A	packages/oxlint/config/src/common/layer-globs.const.ts
  D	packages/oxlint/config/src/common/restricted-syntax.const.ts
  M	packages/oxlint/config/src/eslint-missing.spec.ts
  M	packages/oxlint/config/src/eslint-missing.ts
  M	packages/oxlint/config/src/lib/angular.spec.ts
  M	packages/oxlint/config/src/lib/angular.ts
  M	packages/oxlint/config/src/lib/boundaries.spec.ts
  M	packages/oxlint/config/src/lib/boundaries.ts
  M	packages/oxlint/config/src/lib/typescript-overrides.spec.ts
  M	packages/oxlint/config/src/lib/typescript-overrides.ts
  M	packages/oxlint/config/src/lib/typescript-safety.spec.ts
  M	packages/oxlint/config/src/lib/typescript-safety.ts
  M	packages/oxlint/config/src/lib/typescript.ts
  M	packages/oxlint/config/src/lib/vitest.spec.ts
  M	packages/oxlint/config/src/lib/vitest.ts
  M	packages/oxlint/config/src/local-plugin.spec.ts
  M	packages/oxlint/config/src/local-plugin.ts
  M	packages/oxlint/config/src/test/common/parity.const.ts
  M	packages/oxlint/config/src/test/common/smoke.const.ts
  A	packages/oxlint/config/src/test/fixtures/workspace/apps/shell/src/app/orders.guard.ts
  A	packages/oxlint/config/src/test/fixtures/workspace/apps/shell/src/ends-on-existence.spec.ts
  A	packages/oxlint/config/src/test/fixtures/workspace/apps/shell/src/late-input.component.ts
  A	packages/oxlint/config/src/test/fixtures/workspace/apps/shell/src/restricted-globals.component.ts
  A	packages/oxlint/config/src/test/fixtures/workspace/apps/shell/src/shell.routes.ts
  A	packages/oxlint/config/src/test/fixtures/workspace/libs/shared/src/books/feature/books.ts
  A	packages/oxlint/config/src/test/fixtures/workspace/libs/shared/src/orders/feature/orders.ts
  A	packages/oxlint/config/src/test/fixtures/workspace/libs/shared/src/ui/load-orders.ts
  A	packages/stylelint/no-commented-out-code/CHANGELOG.md
  A	packages/stylelint/no-commented-out-code/LICENSE
  A	packages/stylelint/no-commented-out-code/README.md
  A	packages/stylelint/no-commented-out-code/eslint.config.ts
  A	packages/stylelint/no-commented-out-code/package.json
  A	packages/stylelint/no-commented-out-code/src/index.ts
  A	packages/stylelint/no-commented-out-code/src/rule/no-commented-out-code.spec.ts
  A	packages/stylelint/no-commented-out-code/src/rule/no-commented-out-code.ts
  A	packages/stylelint/no-commented-out-code/src/rule/test/utils/lint-code.spec.util.ts
  A	packages/stylelint/no-commented-out-code/src/rule/utils/comment-group.util.ts
  A	packages/stylelint/no-commented-out-code/src/rule/utils/stylesheet-code.util.ts
  A	packages/stylelint/no-commented-out-code/tsconfig.json
  A	packages/stylelint/no-commented-out-code/tsconfig.lib.json
  A	packages/stylelint/no-commented-out-code/tsconfig.spec.json
  A	packages/stylelint/no-commented-out-code/vitest.config.ts
  M	pnpm-lock.yaml
  M	pnpm-workspace.yaml
  M	shared/rule-docs/src/common/rule-docs.type.ts
  M	shared/rule-docs/src/examples/angular-template/own.ts
  M	shared/rule-docs/src/examples/angular/own.ts
  M	shared/rule-docs/src/examples/boundaries/own.ts
  M	shared/rule-docs/src/examples/boundaries/recommended.ts
  A	shared/rule-docs/src/examples/fastify/own.ts
  M	shared/rule-docs/src/examples/index.ts
  M	shared/rule-docs/src/examples/stylelint/own.ts
  M	shared/rule-docs/src/examples/typescript/local.ts
  M	shared/rule-docs/src/examples/typescript/own.ts
  M	shared/rule-docs/src/pages/extended-rules.ts
  A	shared/rule-docs/src/pages/long-option-sources.const.ts
  M	shared/rule-docs/src/pages/page-samples.const.ts
  M	shared/rule-docs/src/pages/pages.const.ts
  M	shared/rule-docs/src/render/options.spec.ts
  M	shared/rule-docs/src/render/options.ts
  M	shared/rule-docs/src/rules/active-rules.spec.ts
  A	shared/rule-internals/src/common/angular-app-restrictions.const.ts
  A	shared/rule-internals/src/common/angular-files.const.ts
  A	shared/rule-internals/src/common/angular-restrictions.const.ts
  A	shared/rule-internals/src/common/boundaries.const.ts
  A	shared/rule-internals/src/common/layer-fetch.const.ts
  A	shared/rule-internals/src/common/layer-files.const.ts
  A	shared/rule-internals/src/common/preset-options.type.ts
  A	shared/rule-internals/src/common/project-constraints.const.ts
  A	shared/rule-internals/src/common/restricted-syntax.const.ts
  A	shared/rule-internals/src/common/test-folder.const.ts
  A	shared/rule-internals/src/common/vitest-restrictions.const.ts
  A	shared/rule-internals/src/file-path.spec.ts
  A	shared/rule-internals/src/file-path.ts
  A	shared/rule-internals/src/utils/open-groups.util.spec.ts
  A	shared/rule-internals/src/utils/open-groups.util.ts
  A	shared/rule-internals/src/workspace-root.spec.ts
  A	shared/rule-internals/src/workspace-root.ts

### ❤️ Thank You

- Artiom Tofan @F0rty-Tw0
- F0rty-Tw0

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
