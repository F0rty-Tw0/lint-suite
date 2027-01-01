# @lint-suite/eslint-no-unstyled-classes

`@lint-suite/eslint-no-unstyled-classes` is an ESLint rule for Angular HTML templates. It reports static template class names that no component, linked, or global CSS/SCSS stylesheet selects, helping keep Angular and CSS styling contracts aligned.

## Requirements

- ESLint `^10.17.0`
- TypeScript `>=6.0.3 <6.1.0`
- Angular compiler 22.3.4, installed with this plugin
- `@angular-eslint/template-parser` 22 for parsing Angular templates
- Node.js 24

The package is ESM-only.

## Installation

```sh
pnpm add -D @lint-suite/eslint-no-unstyled-classes eslint @angular-eslint/template-parser typescript
```

## Configuration

```js
// eslint.config.mjs
import * as templateParser from '@angular-eslint/template-parser';
import noUnstyledClasses from '@lint-suite/eslint-no-unstyled-classes';

export default [
  {
    files: ['**/*.html'],
    languageOptions: { parser: templateParser },
    plugins: { 'no-unstyled-classes': noUnstyledClasses },
    rules: {
      'no-unstyled-classes/no-unstyled-classes': 'error'
    }
  }
];
```

The plugin contains only the `no-unstyled-classes` rule. The plugin namespace in the configuration is consumer-defined.

## Rule behavior

The rule reads static `class` tokens, `[class.name]` bindings, and literal class names from `[class]`, interpolated class attributes, `routerLinkActive`, `animate.enter`, and `animate.leave`. It deliberately does not analyze `[ngClass]`.

`[class]` is read through `? :`, `&&`, `||`, `??` and parentheses. A string built with `+`, a call or a pipe is not read.

For an Angular component template, styles come from `styleUrl`, `styleUrls`, and inline `styles` in the adjacent component metadata. If metadata declares none, a sibling `.scss` or `.css` file is used. Plain HTML files may link relative stylesheets with `<link rel="stylesheet">`. Linked paths are resolved relative to the consumer file, not relative to this installed package.

When these styles do not select a class, the rule also reads the styles of every component in the folder of the template whose `templateUrl` names it, such as a `landing.component.ts` that uses `hero.component.html`. Such a component only adds known classes: a template that has no stylesheet of its own and none from `globalStyles` stays unchecked. The components of a folder are read again after 10 seconds.

SCSS nesting, selector lists, interpolated selectors, and `@use`, `@import`, and `@forward` partials are resolved. Absolute and root-relative stylesheet links are ignored. A template with no readable stylesheet is not reported, also when the build has global styles.

### Global styles of the build

The rule finds the global stylesheets of an Angular build by itself. When a template has a stylesheet but no stylesheet selects one of its classes, the rule reads the build settings of the project. It reports the class only when the styles named there do not select it either.

The project of a template is the nearest folder at or above it with a `project.json` or `package.json`, or with an entry in the nearest `angular.json`. The settings come from:

- `targets` in `project.json`
- `nx.targets` in `package.json`
- `projects.<name>.architect` or `projects.<name>.targets` in `angular.json`
- `targetDefaults` in `nx.json`, for a target with that name, glob, or executor

In every target, the rule reads `styles` and `stylePreprocessorOptions.includePaths` from `options` and from each entry of `configurations`. Targets of Storybook count too. A path is looked up below the workspace root, the project folder, and `node_modules` of both. `{projectRoot}` and `{workspaceRoot}` are replaced. Missing files are ignored.

| Project of the template                | Styles used                            |
| -------------------------------------- | -------------------------------------- |
| App whose `styles` name existing files | Its own                                |
| Library (`projectType: "library"`)     | Those of all projects in the workspace |
| Project without such `styles`          | Those of all projects in the workspace |

All projects are the folders with a `project.json` or `package.json` that git does not ignore, plus the entries of the nearest `angular.json`. Outside git, every folder except `node_modules` and `.git` is searched. A template without a project folder gets no styles of a build.

A library is shown inside apps, so it knows the styles of every app. An app knows only its own, so a class that exists only in another app is still reported.

In this search, `@use`, `@import`, and `@forward` are looked up beside the importing file first, then in each include path. That holds for the component stylesheets as well.

The settings of the other projects are read again after 10 seconds, so an editor sees a change without a restart.

Limits:

- `import './styles.css'` in a `.ts` file, `<link>` in `index.html`, and Vite settings are not read. Use `globalStyles` for these files.
- An `angular.json` that is not at or above the template is not read. Use `globalStyles` for its styles.
- An entry of an `angular.json` whose `root` lies above that file is not read.
- A glob key in `targetDefaults` may use `*`, `**`, `?`, and `{a,b}`. Other forms are not matched.
- The include paths of a project without `styles` are not used.
- `.sass` and `.less` files are not understood.
- An import that ends in `.css` is not followed. A package import such as `@use 'bootstrap/scss/bootstrap'` is found only when an include path names its `node_modules` folder. Otherwise name that file in `styles` or `globalStyles`.
- When two include paths hold a file of the same name, the first one is used.
- Nx does not lint a library again when only the `styles` of an app changed, unless the inputs of the lint target name that file.
- `styles` of a target and of its default in `nx.json` are added together, although Nx lets one replace the other. This can hide a report.

## Options

```js
{
  rules: {
    'no-unstyled-classes/no-unstyled-classes': [
      'error',
      {
        ignoreClassPatterns: ['^(js|qa|mat|cdk|mdc)-', '^u-'],
        globalStyles: ['src/styles.scss']
      }
    ]
  }
}
```

- `ignoreClassPatterns` defaults to `['^(js|qa|mat|cdk|mdc)-']`. Each string is compiled with the Unicode regular-expression flag. A configured array replaces the default.
- `globalStyles` defaults to `[]`. It is for stylesheets that no build names, and adds to the [styles of the build](#global-styles-of-the-build). Each path is looked up below the project folder of the template (the nearest `project.json` or `package.json`), then the workspace root, then ESLint's working directory; every file found is merged into the template's known classes. Missing files are ignored.

## Examples

Each fixture is checked by this rule alone. Every filename comment identifies a required companion file. Examples using `globalStyles` show a non-default option; all others use default options.

### Valid examples

#### 1. Static class selected by a sibling stylesheet

```html
<!-- card.component.html -->
<div class="card"></div>
```

```scss
// card.component.scss
.card {
}
```

#### 2. Default framework-prefix exemption

```html
<!-- hooks.component.html -->
<button class="mat-button js-hook"></button>
```

```scss
// hooks.component.scss
.other {
}
```

#### 3. Class selected by a component `styleUrl`

```ts
// card.component.ts
import { Component } from '@angular/core';
@Component({
  templateUrl: './card.component.html',
  styleUrl: './card.component.scss'
})
export class CardComponent {}
```

```html
<!-- card.component.html -->
<div class="card"></div>
```

```scss
// card.component.scss
.card {
}
```

#### 4. Class selected by inline component styles

```ts
// banner.component.ts
import { Component } from '@angular/core';
@Component({ templateUrl: './banner.component.html', styles: ['.banner {}'] })
export class BannerComponent {}
```

```html
<!-- banner.component.html -->
<div class="banner"></div>
```

#### 5. Class selected by configured global styles

```js
// Non-default rule option
const options = { globalStyles: ['src/styles.scss'] };
```

```html
<!-- src/app.component.html -->
<main class="app-shell"></main>
```

```scss
// src/styles.scss
.app-shell {
}
```

#### 6. Class selected by the global styles of the build

```json
// project.json
{ "targets": { "build": { "options": { "styles": ["src/styles.scss"] } } } }
```

```html
<!-- src/app.component.html -->
<main class="app-shell app-content"></main>
```

```scss
// src/app.component.scss
.app-content {
}
```

```scss
// src/styles.scss
.app-shell {
}
```

#### 7. Template without a readable stylesheet

```html
<!-- plain.component.html -->
<div class="unresolved"></div>
```

No sibling stylesheet, component metadata, or linked stylesheet is present, so the rule does not report.

### Invalid examples

#### 1. Missing static class

```html
<!-- card.component.html -->
<div class="card missing"></div>
```

```scss
// card.component.scss
.card {
}
```

`missing` is reported.

#### 2. Missing `[class.name]` binding

```html
<!-- card.component.html -->
<div [class.selected]="active"></div>
```

```scss
// card.component.scss
.card {
}
```

`selected` is reported.

#### 3. Missing class in an ordinary linked HTML stylesheet

```html
<!-- page.html -->
<link rel="stylesheet" href="./page.css" />
<main class="missing"></main>
```

```css
/* page.css */
.page {
}
```

`missing` is reported.

#### 4. Missing class despite component `styleUrls`

```ts
// hero.component.ts
import { Component } from '@angular/core';
@Component({
  templateUrl: './hero.component.html',
  styleUrls: ['./hero.component.scss']
})
export class HeroComponent {}
```

```html
<!-- hero.component.html -->
<section class="hero missing"></section>
```

```scss
// hero.component.scss
.hero {
}
```

`missing` is reported.

#### 5. Global class whose stylesheet nothing names

```html
<!-- src/app.component.html -->
<main class="app-shell"></main>
```

```scss
// src/app.component.scss
.app-content {
}
```

```scss
// src/styles.scss (neither in the build settings nor in `globalStyles`)
.app-shell {
}
```

`app-shell` is reported because neither the `styles` of a build nor `globalStyles` names `src/styles.scss`.

## Cache

Parsed component metadata, templates, stylesheets, and the projects of an `angular.json` are cached in memory and persisted under `node_modules/.cache/lint-suite` in the consumer working directory. Cache files are isolated by this package's name, version, and cache format. Set `LINT_SUITE_CACHE_DIR` to choose another directory or `LINT_SUITE_CACHE=0` to disable persistence.

## License

MIT
