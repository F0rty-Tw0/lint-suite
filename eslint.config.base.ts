import { defineConfig, globalIgnores } from 'eslint/config';

import { recommended, vitest } from './packages/lint-suite/src/eslint.ts';

// Modules from before `local/spec-beside-module` that have no spec of their own. Write a spec for a new module instead.
const MODULES_WITHOUT_SPEC = [
  'packages/eslint/fetch-needs-signal/src/rule/utils/constant.util.ts',
  'packages/eslint/fetch-needs-signal/src/rule/utils/global-fetch.util.ts',
  'packages/eslint/fetch-needs-signal/src/rule/utils/last-name.util.ts',
  'packages/eslint/fetch-needs-signal/src/rule/utils/new-request.util.ts',
  'packages/eslint/fetch-needs-signal/src/rule/utils/signal-state.util.ts',
  'packages/eslint/fetch-needs-signal/src/rule/utils/type-wrapper.util.ts',
  'packages/eslint/fetch-needs-signal/src/rule/utils/url-input.util.ts',
  'packages/eslint/file-kind-placement/src/rule/utils/file-kind.util.ts',
  'packages/eslint/meaningful-barrel/src/rule/root-barrel.ts',
  'packages/eslint/modular-boundaries/src/rule/utils/bundled-packages.util.ts',
  'packages/eslint/modular-boundaries/src/rule/utils/config-shape.util.ts',
  'packages/eslint/modular-boundaries/src/rule/utils/guards.util.ts',
  'packages/eslint/modular-boundaries/src/rule/utils/project-adjacency.util.ts',
  'packages/eslint/no-action-in-it/src/rule/utils/action.util.ts',
  'packages/eslint/no-action-in-it/src/rule/utils/assertion.util.ts',
  'packages/eslint/no-action-in-it/src/rule/utils/call-chain.util.ts',
  'packages/eslint/no-action-in-it/src/rule/utils/context-names.util.ts',
  'packages/eslint/no-action-in-it/src/rule/utils/test-callback.util.ts',
  'packages/eslint/no-call-in-condition/src/rule/utils/hoist-report.util.ts',
  'packages/eslint/no-commented-out-code/src/rule/utils/comment-group.util.ts',
  'packages/eslint/no-commented-out-code/src/rule/utils/script-code.util.ts',
  'packages/eslint/no-commented-out-code/src/rule/utils/template-code.util.ts',
  'packages/eslint/no-inline-return-object/src/rule/utils/declared-result-type.util.ts',
  'packages/eslint/no-inline-return-object/src/rule/utils/line-directive.util.ts',
  'packages/eslint/no-inline-return-object/src/rule/utils/result-name.util.ts',
  'packages/eslint/no-modifier-without-base/src/rule/element-classes.ts',
  'packages/eslint/no-unused-angular-fields/src/rule/project-usage/typescript/typescript-dangling-imports.ts',
  'packages/eslint/no-unused-exports/src/rule/disk-resolver.ts',
  'packages/eslint/no-weak-optional-expect/src/rule/utils/optional-receiver.util.ts',
  'packages/eslint/no-weak-optional-expect/src/rule/utils/type-wrapper.util.ts',
  'packages/eslint/no-weak-optional-expect/src/rule/utils/weak-matcher.util.ts',
  'packages/eslint/type-placement/src/rule/utils/runtime-value.util.ts',
  'packages/eslint/util-purity/src/rule/utils/impure-callee.util.ts',
  'packages/lint-suite/src/lib/angular-barrels.ts',
  'packages/stylelint/bem-pattern/src/rule/bem-options.ts',
  'packages/stylelint/bem-pattern/src/rule/utils/class-pattern.util.ts',
  'packages/stylelint/bem-pattern/src/rule/utils/compound-range.util.ts',
  'packages/stylelint/no-commented-out-code/src/rule/utils/comment-group.util.ts',
  'packages/stylelint/no-commented-out-code/src/rule/utils/stylesheet-code.util.ts',
  'shared/rule-docs/src/lint/example-folder.ts',
  'shared/rule-docs/src/lint/lint-stylelint-page.ts',
  'shared/rule-docs/src/pages/extended-rules.ts',
  'shared/rule-docs/src/pages/first-sample.ts',
  'shared/rule-docs/src/render/printable-options.ts',
  'shared/rule-docs/src/rules/eslint-rules.ts',
  'shared/rule-docs/src/rules/stylelint-rules.ts',
  'tools/src/build-package-bundle.ts',
  'tools/src/build-package-declaration-path.ts',
  'tools/src/build-package-declarations.ts',
  'tools/src/build-package-manifest.ts',
  'tools/src/release-notes.ts',
  'tools/src/release-prepare.ts',
  'tools/src/release-projects.ts'
];

// Lint targets run with `node --conditions=development` (nx.json) so the presets load rule sources.
export const baseConfig = defineConfig(
  recommended,
  vitest,
  {
    name: 'base/modules-without-spec',
    files: ['**/src/**/*.ts'],
    rules: {
      'local/spec-beside-module': ['error', { ignore: MODULES_WITHOUT_SPEC }]
    }
  },
  globalIgnores(['**/dist/**', '**/test/fixtures/**'], 'base/ignores')
);
