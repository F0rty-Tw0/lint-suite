# Lint Suite

[![NPM Version](https://img.shields.io/npm/v/lint-suite.svg)](https://www.npmjs.com/package/lint-suite)
[![License](https://img.shields.io/npm/l/lint-suite.svg)](https://github.com/F0rty-Tw0/lint-suite/blob/master/LICENSE)
[![NPM Downloads](https://img.shields.io/npm/dm/lint-suite.svg)](https://www.npmjs.com/package/lint-suite)

[![BuyMeACoffee](https://raw.githubusercontent.com/pachadotdev/buymeacoffee-badges/main/bmc-donate-yellow.svg)](https://buymeacoffee.com/f0rty_tw0)

A comprehensive collection of ESLint Flat configurations for modern web applications.

## Features

- **TypeScript Linting**: Strict typing rules, v8 type-safety replacements, consistent imports, and code organization
- **Angular Support**: Component best practices (including Signals), Angular 21+ template rules, and modern control flow
- **RxJS Guidelines**: Observable patterns, Finnish notation, subject encapsulation, and operator safety
- **Code Style**: Formatting rules, line limits, and structural consistency
- **Accessibility**: ARIA validation, keyboard events, and semantic HTML
- **Testing**: Vitest and Playwright configurations with best-practice rules
- **Servers**: Opt-in `fastify` preset for servers on Fastify and Pino
- **Prettier**: Automatic disabling of formatting rules that conflict with Prettier (`eslint-config-prettier`)
- **Prettier config**: Standalone formatting preset (subpath `lint-suite/prettier`) with the suite's house defaults and Angular/HTML overrides
- **Stylelint**: Standalone preset for SCSS, CSS and inline Angular component styles (subpath `lint-suite/stylelint`) with standard + recess-order + BEM selector enforcement (`lint-suite/bem-pattern`), `lint-suite/no-commented-out-code` and `lint-suite/no-unused-classes`
- **Architecture**: Folder layer boundaries with `eslint-plugin-boundaries`, and workspace project boundaries by tag with `@lint-suite/eslint-modular-boundaries`
- **Additional Support**: JSON (with comment support for tsconfig), Storybook CSF enforcement

## Installation

```bash
pnpm add -D lint-suite
```

## Standalone custom rules

Keep `lint-suite` for the complete presets, or install one custom rule without
the umbrella's framework and tooling dependencies. Each scoped package is
versioned independently. Existing `lint-suite/eslint`, `lint-suite/stylelint`,
and `lint-suite/prettier` imports and rule IDs are unchanged.

```bash
pnpm add -D @lint-suite/eslint-arrow-fits-line eslint typescript typescript-eslint
```

```js
import arrow from '@lint-suite/eslint-arrow-fits-line';
import tseslint from 'typescript-eslint';

export default [
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    plugins: { arrow },
    rules: { 'arrow/arrow-fits-line': 'error' }
  }
];
```

Each ESLint package exports a default plugin containing exactly one rule and
a named export for composition. The TypeScript, Angular and template rules use
camel-cased rule names ending in `Rule`, such as `arrowFitsLineRule` and
`noModifierWithoutBaseRule`. Choose your own plugin namespace; the rule key
below stays fixed and matches the package name without the
`@lint-suite/eslint-` prefix. Packages do not enable rules or configure
parsers automatically. Do not enable a standalone rule alongside its
equivalent umbrella rule unless you want duplicate reports.

| Package                                                                                             | Rule key                           |
| --------------------------------------------------------------------------------------------------- | ---------------------------------- |
| [@lint-suite/eslint-arrow-fits-line](packages/eslint/arrow-fits-line/README.md)                     | `arrow-fits-line`                  |
| [@lint-suite/eslint-barrel-layers](packages/eslint/barrel-layers/README.md)                         | `barrel-layers`                    |
| [@lint-suite/eslint-call-result-name](packages/eslint/call-result-name/README.md)                   | `call-result-name`                 |
| [@lint-suite/eslint-chain-fits-line](packages/eslint/chain-fits-line/README.md)                     | `chain-fits-line`                  |
| [@lint-suite/eslint-chain-receiver-name](packages/eslint/chain-receiver-name/README.md)             | `chain-receiver-name`              |
| [@lint-suite/eslint-component-folder](packages/eslint/component-folder/README.md)                   | `component-folder`                 |
| [@lint-suite/eslint-explicit-accessibility](packages/eslint/explicit-accessibility/README.md)       | `explicit-accessibility`           |
| [@lint-suite/eslint-fetch-needs-signal](packages/eslint/fetch-needs-signal/README.md)               | `fetch-needs-signal`               |
| [@lint-suite/eslint-file-kind-placement](packages/eslint/file-kind-placement/README.md)             | `file-kind-placement`              |
| [@lint-suite/eslint-layer-packages](packages/eslint/layer-packages/README.md)                       | `layer-packages`                   |
| [@lint-suite/eslint-max-condition-operands](packages/eslint/max-condition-operands/README.md)       | `max-condition-operands`           |
| [@lint-suite/eslint-meaningful-barrel](packages/eslint/meaningful-barrel/README.md)                 | `meaningful-barrel`                |
| [@lint-suite/eslint-modular-boundaries](packages/eslint/modular-boundaries/README.md)               | `modular-boundaries`               |
| [@lint-suite/eslint-named-callback](packages/eslint/named-callback/README.md)                       | `named-callback`                   |
| [@lint-suite/eslint-no-action-in-it](packages/eslint/no-action-in-it/README.md)                     | `no-action-in-it`                  |
| [@lint-suite/eslint-no-call-in-condition](packages/eslint/no-call-in-condition/README.md)           | `no-call-in-condition`             |
| [@lint-suite/eslint-no-cross-slice-import](packages/eslint/no-cross-slice-import/README.md)         | `no-cross-slice-import`            |
| [@lint-suite/eslint-no-commented-out-code](packages/eslint/no-commented-out-code/README.md)         | `no-commented-out-code`            |
| [@lint-suite/eslint-no-component-tag-query](packages/eslint/no-component-tag-query/README.md)       | `no-component-tag-query`           |
| [@lint-suite/eslint-no-grouped-condition](packages/eslint/no-grouped-condition/README.md)           | `no-grouped-condition`             |
| [@lint-suite/eslint-no-inline-object-types](packages/eslint/no-inline-object-types/README.md)       | `no-inline-object-types`           |
| [@lint-suite/eslint-no-inline-return-object](packages/eslint/no-inline-return-object/README.md)     | `no-inline-return-object`          |
| [@lint-suite/eslint-no-inner-function](packages/eslint/no-inner-function/README.md)                 | `no-inner-function`                |
| [@lint-suite/eslint-no-nested-object-value](packages/eslint/no-nested-object-value/README.md)       | `no-nested-object-value`           |
| [@lint-suite/eslint-no-public-writable-signal](packages/eslint/no-public-writable-signal/README.md) | `no-public-writable-signal`        |
| [@lint-suite/eslint-no-spread-expression](packages/eslint/no-spread-expression/README.md)           | `no-spread-expression`             |
| [@lint-suite/eslint-no-unused-exports](packages/eslint/no-unused-exports/README.md)                 | `no-unused-exports`                |
| [@lint-suite/eslint-no-weak-optional-expect](packages/eslint/no-weak-optional-expect/README.md)     | `no-weak-optional-expect`          |
| [@lint-suite/eslint-one-line-guard](packages/eslint/one-line-guard/README.md)                       | `one-line-guard`                   |
| [@lint-suite/eslint-readonly-type-properties](packages/eslint/readonly-type-properties/README.md)   | `readonly-type-properties`         |
| [@lint-suite/eslint-spec-beside-module](packages/eslint/spec-beside-module/README.md)               | `spec-beside-module`               |
| [@lint-suite/eslint-ternary-branch-shape](packages/eslint/ternary-branch-shape/README.md)           | `ternary-branch-shape`             |
| [@lint-suite/eslint-test-file-shape](packages/eslint/test-file-shape/README.md)                     | `test-file-shape`                  |
| [@lint-suite/eslint-type-placement](packages/eslint/type-placement/README.md)                       | `type-placement`                   |
| [@lint-suite/eslint-util-purity](packages/eslint/util-purity/README.md)                             | `util-purity`                      |
| [@lint-suite/eslint-no-unused-angular-fields](packages/eslint/no-unused-angular-fields/README.md)   | `no-unused-angular-fields`         |
| [@lint-suite/eslint-no-unstyled-classes](packages/eslint/no-unstyled-classes/README.md)             | `no-unstyled-classes`              |
| [@lint-suite/eslint-no-modifier-without-base](packages/eslint/no-modifier-without-base/README.md)   | `no-modifier-without-base`         |
| [@lint-suite/eslint-bem-class-pattern](packages/eslint/bem-class-pattern/README.md)                 | `bem-class-pattern`                |
| [@lint-suite/stylelint-bem-pattern](packages/stylelint/bem-pattern/README.md)                       | `lint-suite/bem-pattern`           |
| [@lint-suite/stylelint-no-commented-out-code](packages/stylelint/no-commented-out-code/README.md)   | `lint-suite/no-commented-out-code` |
| [@lint-suite/stylelint-no-unused-classes](packages/stylelint/no-unused-classes/README.md)           | `lint-suite/no-unused-classes`     |

The unused-exports and Angular instance-field rules need a configured
TypeScript project for project analysis. `no-unstyled-classes` and the
Stylelint rules resolve linked component/template/style files in your project;
their package READMEs cover the parser and file requirements.

## Umbrella dependencies

```bash
pnpm add -D eslint typescript typescript-eslint eslint-config-prettier
```

If you use the Prettier preset (`lint-suite/prettier`), also install its peer dependency:

```bash
pnpm add -D prettier
```

## Usage

Create an `eslint.config.mjs` file in your project root:

```js
import { recommended } from 'lint-suite/eslint';

export default [...recommended];
```

Or selectively include configurations:

```js
import { base, javascript, typescript, prettier } from 'lint-suite/eslint';

export default [
  ...base,
  ...javascript,
  ...typescript,
  ...prettier // Must be last to disable conflicting formatting rules
];
```

### Composing framework configs on top

`recommended` is intentionally framework-agnostic — it ships only the language + architecture + format baseline (`base`, `javascript`, `typescript`, `json`, `boundaries`, `prettier`). Add the framework/tooling configs your project actually uses:

```js
import { recommended, angular, angularTemplate, rxjs, vitest } from 'lint-suite/eslint';

export default [...recommended, ...angular, ...angularTemplate, ...rxjs, ...vitest];
```

`recommended` already ends with `prettier`. The composable configs above are rule-only, so appending them after `recommended` is safe — but if a config you add re-enables a formatting rule, append `...prettier` again at the very end.

### Fastify servers

`fastify` holds the rules for a server on Fastify and Pino. It is not part of `recommended`. Add it after `recommended`, in the config of the server project:

```js
import { recommended, fastify, vitest } from 'lint-suite/eslint';

export default [...recommended, ...fastify, ...vitest];
```

What it reports, and what to write instead:

```ts
// Wrong
await fetch(url);
throw new HttpError(response.status);
request.log.error({ error }, 'Order failed');
app.log.info('Order sent'); // in feature/ and domain-logic/
console.error('Order failed');
process.stdout.write('Order sent');

// Right
await fetch(url, { signal: AbortSignal.timeout(5000) });
throw new HttpError(502);
request.log.error({ err: error }, 'Order failed');
request.log.info('Order sent');
```

When one config covers more projects, limit it to the server:

```js
import { defineConfig } from 'eslint/config';
import { recommended, fastify } from 'lint-suite/eslint';

export default defineConfig(...recommended, { files: ['apps/api/**/*.ts'], extends: [fastify] });
```

`angular` and `fastify` each set the list of `no-restricted-syntax`, so in one config the later one wins. Keep them on separate files, as above.

The preset sees only fixed names in `.ts` files, not in `.mts` and `.cts` files:

- `new HttpError(status)` passes, and so does the status of a variable that is not called `response`.
- `this.app.log` passes, and so does a `log` that a function takes out of its parameter.
- Handing the logger to a function or a constructor passes, because that writes no log line: `useAppLogger(app.log)`. Only a direct argument passes, so `run({ log: app.log })` is reported.

The preset sets `no-restricted-syntax` and `no-restricted-properties`. If your own config sets one of them later for the same files, your list replaces the whole list of the preset.

## Available Configurations

| Configuration                                       | Description                                                                                                                      |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| [`base`](docs/rules/base.md)                        | Core JavaScript rules, formatting, and complexity limits                                                                         |
| [`javascript`](docs/rules/javascript.md)            | JavaScript-specific rules (`@eslint/js` recommended)                                                                             |
| [`typescript`](docs/rules/typescript.md)            | TypeScript strict typing, imports, and naming conventions                                                                        |
| [`angular`](docs/rules/angular.md)                  | Angular component best practices with Signal support                                                                             |
| [`angularTemplate`](docs/rules/angular-template.md) | HTML template rules with accessibility and performance                                                                           |
| [`rxjs`](docs/rules/rxjs.md)                        | Observable patterns, operator safety, and subscriptions                                                                          |
| [`vitest`](docs/rules/vitest.md)                    | Vitest testing rules and matcher improvements, and a spec beside each module                                                     |
| [`playwright`](docs/rules/playwright.md)            | Playwright e2e locator and matcher best practices                                                                                |
| [`fastify`](docs/rules/fastify.md)                  | Fastify and Pino server rules: `fetch` with a `signal`, error logs, own status codes (opt-in)                                    |
| [`json`](docs/rules/json.md)                        | JSON linting with comment support for tsconfig/vscode                                                                            |
| [`storybook`](docs/rules/storybook.md)              | Storybook CSF enforcement                                                                                                        |
| [`boundaries`](docs/rules/boundaries.md)            | Import rules between folder layers, feature slices and tagged projects; files, servers and the environment stay in their folders |
| `prettier`                                          | Disables rules that conflict with Prettier (use last)                                                                            |
| **`recommended`**                                   | **Baseline only: `base` + `javascript` + `typescript` + `json` + `boundaries` + `prettier` — compose the rest on top**           |

## Customization

You can override any rules by adding a `rules` section to your ESLint config:

```js
import { typescript, prettier } from 'lint-suite/eslint';

export default [
  ...typescript,
  {
    rules: {
      '@typescript-eslint/explicit-function-return-type': 'off'
    }
  },
  ...prettier
];
```

## Stylelint and Prettier presets

These are standalone configs exported as subpaths — they are not part of the `recommended` ESLint array.

```js
// stylelint.config.mjs
import { stylelint } from 'lint-suite/stylelint';

export default stylelint;
```

```js
// prettier.config.mjs
import { prettier } from 'lint-suite/prettier';

export default prettier;
```

The Prettier preset is published with `prettier` as a peer dependency. The Stylelint preset requires `stylelint` and the referenced shared configs/plugins, which ship as dependencies of this package.

### stylelint

- Scoped to `**/*.scss` and `**/*.css` via an `overrides` entry (SCSS is a CSS superset; SCSS-only rules simply don't fire on `.css`)
- A second entry for `**/*.ts` runs the same rules, except `lint-suite/no-unused-classes`, on inline component styles once your command includes `.ts` files (see [Inline component styles](packages/lint-suite/README.md#inline-component-styles))
- Extends `stylelint-config-standard`, `stylelint-config-standard-scss`, and `stylelint-config-recess-order`
- `selector-class-pattern`: BEM-aware class names with ITCSS-style namespace prefixes (`o-`, `c-`, `u-`, `is-`, `has-`, `js-`, `qa-`, etc.)
- `lint-suite/bem-pattern`: reports selectors and custom properties outside the BEM block named after the file, in `*.component.scss`/`*.component.css` and in stylesheets beside a same-name `.ts` or `.html` file, and in inline component styles; ignores `--mdc`/`--sys` custom properties (see [its README](packages/stylelint/bem-pattern/README.md))
- `lint-suite/no-commented-out-code`: reports comments that hold code and stylesheets that hold only comments (see [its README](packages/stylelint/no-commented-out-code/README.md))
- `color-named`, `color-no-hex`, `function-disallowed-list`: report colors written out as a name, a hex value or a function such as `rgb()`, except in files that define them, such as `_tokens.scss` (see [Colors](packages/lint-suite/README.md#colors))
- `reportDescriptionlessDisables`, `reportNeedlessDisables`, `reportUnscopedDisables`: report a `stylelint-disable` comment without a reason, without a problem to hide or without a rule name (see [Disable comments](packages/lint-suite/README.md#disable-comments))
- `no-descending-specificity`: disabled

### prettier (format config)

- `singleQuote: true`, `semi: true`, `tabWidth: 2`, `printWidth: 135`
- `trailingComma: 'none'`, `bracketSpacing: true`, `bracketSameLine: true`, `arrowParens: 'always'`, `endOfLine: 'lf'`
- Overrides: `*.html` → `html` parser, `*.component.html` → `angular` parser

## Rules

Each page lists the rules that one preset turns on, with wrong and right examples. If several presets turn on the same rule, one page has the examples and the others link to it.

- [All rule pages](docs/rules/README.md)
- [Stylelint rules](docs/rules/stylelint.md)
- [Custom rule packages](#standalone-custom-rules)

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for contribution guidelines.
See [CHANGELOG.md](./packages/lint-suite/CHANGELOG.md) for version history.
See [RELEASE_NOTES.md](./packages/lint-suite/RELEASE_NOTES.md) for detailed release notes.

## License

MIT
