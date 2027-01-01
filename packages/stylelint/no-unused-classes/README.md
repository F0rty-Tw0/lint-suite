# @lint-suite/stylelint-no-unused-classes

`@lint-suite/stylelint-no-unused-classes` is a Stylelint rule for CSS and SCSS used by Angular or HTML templates. It reports emitted class selectors that no linked template uses, helping remove stale component styles without requiring ESLint. In a global stylesheet of the build, it reports the classes that nothing in the workspace names.

## Requirements

- Stylelint 18.2.0
- TypeScript `>=6.0.3 <6.1.0`
- Angular compiler 22.3.4, installed with this plugin
- Node.js 24

The package is ESM-only. It is a Stylelint plugin and does not require ESLint.

## Installation

```sh
pnpm add -D @lint-suite/stylelint-no-unused-classes stylelint postcss-scss typescript
```

## Configuration

```js
// stylelint.config.mjs
import noUnusedClasses from '@lint-suite/stylelint-no-unused-classes';

export default {
  customSyntax: 'postcss-scss',
  plugins: [noUnusedClasses],
  rules: {
    'lint-suite/no-unused-classes': true
  }
};
```

The default export is the single existing `createPlugin('lint-suite/no-unused-classes', rule)` object. The rule name remains `lint-suite/no-unused-classes`.

## Rule behavior

For a component stylesheet, the rule reads every adjacent component whose `styleUrl` or `styleUrls` resolves to that file and merges its `templateUrl` or inline `template`. If no component declares the stylesheet, it falls back to the sibling HTML file and HTML files that link the stylesheet with `<link rel="stylesheet">`. Linked paths are resolved relative to consumer files. Templates elsewhere below the Stylelint working directory are also considered; `node_modules`, `dist`, `coverage`, and dot-directories are skipped.

The rule resolves SCSS nesting and selector lists. It ignores selectors beyond `::ng-deep`, `/deep/`, or `>>>`, host pseudo arguments, interpolated class names, and classes reached through `@extend`, also with `!optional`. If a linked template contains a class source that cannot be determined statically, the stylesheet is not reported rather than guessed at.

Classes come from `class`, `ngClass`, `routerLinkActive`, `animate.enter` and `animate.leave`, each with or without brackets, and from `[class.name]`, `[className]`, `[attr.class]` and `[classList]`.

Bindings are read through `? :`, `&&`, `||`, `??` and parentheses. A string built with `+`, a call or a pipe is not read.

A stylesheet without a template is checked only when it is global. Any other one, such as a partial that only component stylesheets load, is not reported.

### Global stylesheets

A stylesheet without a template is global when the build settings of a project in the workspace name it under `styles`, or when a stylesheet named there loads it with `@use`, `@forward`, or `@import`, directly or through others. An import is looked up beside the importing file first, then in the include paths of that project.

The build settings are those in `project.json`, `package.json`, `angular.json`, and `nx.json`. The README of `no-unstyled-classes` lists [what is read from them](https://github.com/F0rty-Tw0/lint-suite/blob/master/packages/eslint/no-unstyled-classes/README.md#global-styles-of-the-build). A stylesheet outside every project is not global.

| Class in a global stylesheet                                       | Reported |
| ------------------------------------------------------------------ | -------- |
| Named in any template or code file of the workspace                | No       |
| Only its start is named, as in `` `button--${size}` ``             | No       |
| Extended by any stylesheet of the workspace, its own file included | No       |
| Matches `ignoreClassPatterns`                                      | No       |
| Named only in a spec or a lint config, or nowhere                  | Yes      |

The message is `Unexpected class ".x" not used anywhere in the workspace`. For a stylesheet with templates, it is `Unexpected class ".x" not used by any template of this stylesheet`.

**Named** means that the class name stands as a whole word in the text of an `.html`, `.ts`, `.tsx`, `.js`, or `.mjs` file. This is a text search, because code also sets global classes with `classList`, `host`, `panelClass`, and plain strings. Comments in code and folders such as `docs` count too. `.button`, `'button'`, and `[class.button]` name `button`, but `button--big` does not: a letter, a digit, `-`, or `_` directly before or after the name makes it another word. A name is searched without its CSS escapes, so `.sm\:flex` is searched as `sm:flex`.

**Its start is named** when the text has a start of the class name that ends in `-` or `_`, followed directly by a quote, a backtick, `${`, or `{{`. So `'button--' + size` keeps every class that starts with `button--`. `'my-button--'` keeps none of them.

**Extended** means reached by `@extend`, also with `!optional`, in any `.scss` or `.css` file of the workspace. A file that cannot be parsed extends nothing.

These files do not count:

- files that git ignores; outside git, those in `node_modules` and `.git`
- `*.spec.*` files
- lint configs: files whose name starts with `eslint.config.`, `stylelint.config.`, `.eslintrc`, `.stylelintrc`, or `oxlint`

Classes that a library sets, such as `swiper-slide`, are often named nowhere in the workspace. List them in [`ignoreClassPatterns`](#options).

The files of the workspace are read again when a global stylesheet is linted more than 10 seconds later, so an editor sees a change without a restart. Large generated or vendored code files that git tracks make this slower.

Limits:

- A class whose name is a common word, such as `button`, nearly always counts as used.
- A class is reported although it is used in these cases. List it in `ignoreClassPatterns`.
  - Only a template outside the workspace uses it, such as one of a published package or a CMS.
  - Its name appears only in another kind of file, such as `.jsx`, `.cjs`, `.mts`, `.cts`, `.vue`, `.svelte`, `.astro`, `.md`, `.mdx`, or `.json`.
  - Code builds its name from the end, as in `` `${block}__title` ``, or joins it from a list.
  - Only an `@extend` with interpolation, or one in a `.sass` or `.less` file, reaches it.
  - Only a file in a git submodule, or in another git repository inside the workspace, uses it. Git does not list those files.
- A stylesheet that only code loads, such as with `import './styles.css'`, is not checked.
- Some imports are not followed, so a stylesheet that is loaded only through them is not checked: one of a `.css` file, with or without the ending, `url(…)`, the second and later names of one `@import`, `meta.load-css`, and a package that no include path holds. `.sass` and `.less` files are not read either. When two links lead to one folder, `../` in its stylesheets is looked up from the first link only.
- With `stylelint --cache` or a cached Nx lint, a global stylesheet that passed is not checked again when only the file that used its class changes. The report comes with the next run without the cache, or when the stylesheet or the config changes.

## Options

```js
{
  rules: {
    'lint-suite/no-unused-classes': [
      true,
      { ignoreClassPatterns: ['^(js|qa|mat|cdk|mdc)-', '^u-'] }
    ]
  }
}
```

`ignoreClassPatterns` defaults to `['^(js|qa|mat|cdk|mdc)-']`. Each string is compiled with the Unicode regular-expression flag. A configured array replaces the default, so keep `^(js|qa|mat|cdk|mdc)-` in it. When a global stylesheet styles classes that a library sets, add them, as in `^swiper-`.

A value that is not an array, or a string that is not a valid regular expression, gives the invalid-option warning of Stylelint, and the stylesheet is not checked.

## Examples

Each fixture is checked by this Stylelint rule alone. The stylesheet filename and listed companion files are required to resolve template usage. The `ignoreClassPatterns` example uses a non-default option; all other examples use default options.

### Valid examples

#### 1. Class used by a sibling template

```html
<!-- card.component.html -->
<div class="card"></div>
```

```scss
// card.component.scss
.card {
  color: red;
}
```

#### 2. Nested class used by a sibling template

```html
<!-- panel.component.html -->
<div class="panel"><span class="panel__title"></span></div>
```

```scss
// panel.component.scss
.panel {
  &__title {
    color: red;
  }
}
```

#### 3. Class used by an inline Angular template

```ts
// banner.component.ts
import { Component } from '@angular/core';
@Component({
  template: '<div class="banner"></div>',
  styleUrl: './banner.component.scss'
})
export class BannerComponent {}
```

```scss
// banner.component.scss
.banner {
  color: red;
}
```

#### 4. Default framework-prefix exemption

```html
<!-- hooks.component.html -->
<div></div>
```

```scss
// hooks.component.scss
.mat-button {
  color: red;
}
```

#### 5. Class ignored by a configured pattern

```js
// Non-default rule option
const options = { ignoreClassPatterns: ['^u-'] };
```

```html
<!-- utility.component.html -->
<div></div>
```

```scss
// utility.component.scss
.u-hidden {
  display: none;
}
```

#### 6. Dynamic template class source

```html
<!-- grid.component.html -->
<div [ngClass]="classes"></div>
```

```scss
// grid.component.scss
.possibly-used {
  display: grid;
}
```

The rule does not report this stylesheet because the template's class source is not statically known.

#### 7. Classes of a global stylesheet named in code

```json
// project.json
{ "targets": { "build": { "options": { "styles": ["src/styles.scss"] } } } }
```

```ts
// src/dialog.ts
export const openDialog = (size: string): void => {
  document.body.classList.add('has-dialog', `dialog--${size}`);
};
```

```scss
// src/styles.scss
.has-dialog {
  overflow: hidden;
}
.dialog--large {
  width: 100%;
}
```

`has-dialog` is named in full, and `dialog--large` by its start.

### Invalid examples

#### 1. Unused sibling stylesheet class

```html
<!-- card.component.html -->
<div class="card"></div>
```

```scss
// card.component.scss
.card {
  color: red;
}
.unused {
  color: blue;
}
```

`.unused` is reported.

#### 2. Unused nested SCSS class

```html
<!-- panel.component.html -->
<div class="panel"></div>
```

```scss
// panel.component.scss
.panel {
  color: red;
  &__title {
    color: blue;
  }
}
```

`.panel__title` is reported.

#### 3. Unused class with an inline Angular template

```ts
// banner.component.ts
import { Component } from '@angular/core';
@Component({
  template: '<div class="banner"></div>',
  styleUrl: './banner.component.scss'
})
export class BannerComponent {}
```

```scss
// banner.component.scss
.banner {
  color: red;
}
.unused {
  color: blue;
}
```

`.unused` is reported.

#### 4. Unused class in a stylesheet linked from HTML

```html
<!-- page.html -->
<link rel="stylesheet" href="./theme.css" />
<main class="theme"></main>
```

```css
/* theme.css */
.theme {
  color: red;
}
.unused {
  color: blue;
}
```

`.unused` is reported.

#### 5. Unused class shared by component styles

```ts
// left.component.ts
import { Component } from '@angular/core';
@Component({ template: '<div class="left"></div>', styleUrl: './shared.scss' })
export class LeftComponent {}

// right.component.ts
import { Component } from '@angular/core';
@Component({ template: '<div class="right"></div>', styleUrl: './shared.scss' })
export class RightComponent {}
```

```scss
// shared.scss
.left {
  color: red;
}
.right {
  color: blue;
}
.unused {
  color: green;
}
```

`.unused` is reported after usage from both component templates is merged.

#### 6. Unused class in a global stylesheet

```json
// project.json
{ "targets": { "build": { "options": { "styles": ["src/styles.scss"] } } } }
```

```html
<!-- src/app.component.html -->
<main class="app-shell"></main>
```

```scss
// src/styles.scss
.app-shell {
  display: grid;
}
.shell {
  color: blue;
}
```

`.shell` is reported because no file of the workspace names it: `app-shell` is another word.

## Cache

Parsed component metadata, templates, the projects of an `angular.json`, and the imports and `@extend` classes of stylesheets are cached in memory and persisted under `node_modules/.cache/lint-suite` in the consumer working directory. Cache files are isolated by this package's name, version, and cache format. Set `LINT_SUITE_CACHE_DIR` to choose another directory or `LINT_SUITE_CACHE=0` to disable persistence.

## License

MIT
