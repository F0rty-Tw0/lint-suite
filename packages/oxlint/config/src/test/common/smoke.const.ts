import type { SmokeTrigger } from './smoke.type.ts';

export const SMOKE_WORKSPACE = 'workspace';

export const SMOKE_CONFIG = 'oxlint.config.ts';

export const KEPT_OFF_WORKSPACE = 'kept-off';

export const SMOKE_ACCEPTED_STATUSES: number[] = [0, 1];

export const JS_PLUGIN_ERROR = 'Error running JS plugin';

export const ONE_LINE_GUARD_RULE = 'local/one-line-guard';

export const CALL_RESULT_RULE = 'local/call-result-name';

export const CALL_RESULT_FILE = 'apps/shell/src/local-call-result-name.ts';

const GUARD_FILE = 'apps/shell/src/local-one-line-guard.ts';

export const SUPPRESSED_GUARD_FILE = 'apps/shell/src/suppressed-one-line-guard.ts';

export const MINIFIED_GUARD_FILE = 'apps/shell/src/minified-one-line-guard.min.ts';

const SLICE_API_FILE = 'libs/shared/src/orders/feature/needs-box.ts';

/** The file takes a name of `domain-logic/` from another slice through its API. */
export const SILENT_SLICE_RULES: SmokeTrigger[] = [
  { rule: 'no-cross-slice-import/no-cross-slice-import', file: SLICE_API_FILE },
  { rule: 'local/barrel-layers', file: SLICE_API_FILE },
  { rule: 'boundaries/dependencies', file: SLICE_API_FILE }
];

export const SMOKE_TRIGGERS: SmokeTrigger[] = [
  { rule: ONE_LINE_GUARD_RULE, file: GUARD_FILE },
  { rule: CALL_RESULT_RULE, file: CALL_RESULT_FILE },
  {
    rule: 'local/named-callback',
    file: 'apps/shell/src/local-named-callback.ts'
  },
  {
    rule: 'local/no-inner-function',
    file: 'apps/shell/src/local-no-inner-function.ts'
  },
  {
    rule: 'local/spec-beside-module',
    file: 'apps/shell/src/local-spec-beside-module.ts'
  },
  {
    rule: 'eslint-js/no-restricted-syntax',
    file: 'apps/shell/src/eslint-js-no-restricted-syntax.ts'
  },
  {
    rule: 'eslint-js/no-restricted-syntax',
    file: 'apps/shell/src/inline-timer.ts'
  },
  {
    rule: 'eslint-js/no-restricted-syntax',
    file: 'apps/shell/src/late-input.component.ts'
  },
  {
    rule: 'eslint-js/no-restricted-syntax',
    file: 'apps/shell/src/caught-read.component.ts'
  },
  {
    rule: 'eslint-js/no-restricted-syntax',
    file: 'apps/shell/src/early-loading.service.ts'
  },
  {
    rule: 'eslint-js/no-restricted-syntax',
    file: 'apps/shell/src/ends-on-existence.spec.ts'
  },
  {
    rule: 'eslint/no-restricted-globals',
    file: 'apps/shell/src/restricted-globals.component.ts'
  },
  {
    rule: 'eslint/no-restricted-globals',
    file: 'libs/shared/src/ui/load-orders.ts'
  },
  {
    rule: 'typescript/no-restricted-types',
    file: 'apps/shell/src/app/orders.guard.ts'
  },
  {
    rule: 'eslint-js/no-restricted-syntax',
    file: 'apps/shell/src/shell.routes.ts'
  },
  {
    rule: 'no-cross-slice-import/no-cross-slice-import',
    file: 'libs/shared/src/orders/feature/orders.ts'
  },
  {
    rule: 'local/barrel-layers',
    file: 'libs/shared/src/ui/room-count.ts'
  },
  {
    rule: 'local/barrel-layers',
    file: 'libs/shared/src/orders/feature/first-book.ts'
  },
  {
    rule: 'local/component-folder',
    file: 'libs/shared/src/ui/order-card.component.ts'
  },
  {
    rule: 'local/layer-packages',
    file: 'libs/shared/src/ui/open-room.ts'
  },
  {
    rule: 'local/no-component-tag-query',
    file: 'libs/shared/src/ui/focus-menu.ts'
  },
  {
    rule: 'local/no-public-writable-signal',
    file: 'libs/shared/src/domain-logic/room.service.ts'
  },
  {
    rule: 'meaningful-barrel/meaningful-barrel',
    file: 'libs/shared/src/cards/index.ts'
  },
  {
    rule: '@stylistic/padding-line-between-statements',
    file: 'apps/shell/src/stylistic-padding-line.ts'
  },
  {
    rule: 'boundaries/dependencies',
    file: 'libs/shared/src/ui/boundaries.ts'
  },
  {
    rule: 'modular-boundaries/modular-boundaries',
    file: 'libs/shared/src/modular-boundaries.ts'
  },
  {
    rule: '@angular-eslint/prefer-service-decorator',
    file: 'libs/shared/src/domain-logic/room.service.ts'
  },
  {
    rule: '@angular-eslint/prefer-output-readonly',
    file: 'apps/shell/src/angular.component.ts'
  },
  {
    rule: '@smarttools/rxjs/no-sharereplay',
    file: 'apps/shell/src/rxjs-no-sharereplay.ts'
  },
  {
    rule: 'playwright/no-wait-for-timeout',
    file: 'apps/shell/src/playwright-no-wait-for-timeout.e2e.ts'
  },
  {
    rule: 'storybook/no-stories-of',
    file: 'apps/shell/src/storybook-no-stories-of.stories.ts'
  }
];
