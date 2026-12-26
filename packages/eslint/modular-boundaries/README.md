# @lint-suite/eslint-modular-boundaries

`@lint-suite/eslint-modular-boundaries` is an ESLint rule that enforces dependency constraints between workspace projects by tag, without depending on Nx. It reads pnpm, npm, Turborepo, Nx and moon workspace files, and follows the semantics of Nx's `enforce-module-boundaries` rule except where [Differences from Nx](#differences-from-nx) says otherwise. A second rule, [`dependency-checks`](#dependency-checks), keeps each project's `package.json` dependencies in step with its imports, installed versions and pnpm catalogs.

## Install

Requires Node.js 24+, ESLint ^10.17.0, and TypeScript `>=6.0.3 <6.1.0`.

```sh
pnpm add -D @lint-suite/eslint-modular-boundaries eslint@^10.17.0 typescript@">=6.0.3 <6.1.0" typescript-eslint
```

The rule needs a TypeScript-aware parser for `.ts` files but no type information. Installing the plugin does not configure a parser.

```js
// eslint.config.js
import modularBoundaries from '@lint-suite/eslint-modular-boundaries';
import tseslint from 'typescript-eslint';

export default tseslint.config({
  files: ['**/*.ts'],
  languageOptions: { parser: tseslint.parser },
  plugins: { 'modular-boundaries': modularBoundaries },
  rules: { 'modular-boundaries/modular-boundaries': 'error' }
});
```

## Workspaces and projects

The workspace root is the nearest directory above the linted file that contains, in this order: `pnpm-workspace.yaml`, a `package.json` with a `workspaces` field, `nx.json`, a `turbo.json` without `extends`, or `.moon/workspace.yml`. Set the `workspaceRoot` option to skip the search. Without a workspace root, the rule does nothing.

Projects are the union of:

- `package.json` directories matched by `pnpm-workspace.yaml` `packages` or `package.json` `workspaces`,
- every `project.json` directory,
- moon projects from `.moon/workspace.yml` `projects` (globs, an id-to-path map, or `{ globs, sources }`).

Files are listed with `git ls-files`, so `.gitignore`d files are skipped; outside a git repository the rule walks the directory tree and skips `node_modules` and `.git`. Paths in `.nxignore` and in nested workspaces are dropped. A file outside every project is not checked.

A project's id is, first present: `project.json` `name`; `package.json` `nx.name`; the moon project id; `package.json` `name`; the project path relative to the workspace root.

## Tag sources

A project's tags are the union of:

| File (in project root) | Field                                                              |
| ---------------------- | ------------------------------------------------------------------ |
| `project.json`         | `tags`                                                             |
| `package.json`         | `nx.tags`                                                          |
| `package.json`         | top-level `tags` (this rule's own convention for plain workspaces) |
| `package.json`         | implicit `npm:private` when `private` is true, else `npm:public`   |
| `package.json`         | implicit `npm:<keyword>` for each entry in `keywords`              |
| `turbo.json`           | `tags`                                                             |
| `moon.yml`             | `tags`                                                             |

For example, in a plain pnpm workspace:

```json
// packages/feature/package.json
{
  "name": "@ws/feature",
  "tags": ["type:feature"],
  "dependencies": { "@ws/data": "workspace:*", "@ws/ui": "workspace:*" }
}
```

## Constraints

Constraints come from three places, checked in this order:

1. The `depConstraints` option, in array order.
2. Root `turbo.json` `boundaries.tags`, when `configSources.turbo` is not `false`.
3. `.moon/workspace.yml` `constraints.tagRelationships`, when `configSources.moon` is not `false`.

Turborepo `dependencies.allow` / `deny` constrain the tags of a tagged project's dependencies; `dependents.allow` / `deny` constrain the tags of the projects that import it. Turborepo lists also match package names.

```json
// turbo.json
{
  "boundaries": {
    "tags": {
      "web": { "dependencies": { "deny": ["internal"] } },
      "internal": { "dependents": { "allow": ["@t/admin"] } },
      "leaf": { "dependencies": { "allow": [] } }
    }
  }
}
```

A moon tag relationship lets a project with the tag import only projects carrying the same tag or at least one of the listed tags. An empty list allows every import, as in moon.

```yaml
# .moon/workspace.yml
constraints:
  tagRelationships:
    next:
      - 'react-ui'
```

## Options

| Option                        | Type                                              | Default         |
| ----------------------------- | ------------------------------------------------- | --------------- |
| `allow`                       | `string[]`                                        | `[]`            |
| `depConstraints`              | `DepConstraint[]`                                 | `[]`            |
| `ignoredCircularDependencies` | `[string, string][]`                              | `[]`            |
| `checkCircularDependencies`   | `boolean`                                         | `true`          |
| `checkUndeclaredDependencies` | `boolean`                                         | `true`          |
| `configSources`               | `{ turbo?: boolean; moon?: boolean }`             | both `true`     |
| `workspaceRoot`               | `string`, absolute or relative to `process.cwd()` | found by search |

Unknown options, including the Nx options this rule does not support (`enforceBuildableLibDependency`, `banTransitiveDependencies` and others), are an ESLint configuration error.

### `depConstraints`

Each entry has the Nx shape and exactly one of `sourceTag` or `allSourceTags`:

- `sourceTag`: the constraint applies to projects carrying this tag.
- `allSourceTags`: the constraint applies to projects carrying all of these tags.
- `onlyDependOnLibsWithTags`: the imported project must carry at least one of these tags. `[]` allows only untagged projects.
- `notDependOnLibsWithTags`: the imported project must carry none of these tags.
- `bannedExternalImports`: npm imports matching any pattern are reported.
- `allowedExternalImports`: npm imports matching no pattern are reported. `[]` bans every npm import.

```js
'modular-boundaries/modular-boundaries': ['error', {
  depConstraints: [
    { sourceTag: 'type:feature', onlyDependOnLibsWithTags: ['type:ui'] }
  ]
}]
```

```js
'modular-boundaries/modular-boundaries': ['error', {
  depConstraints: [
    { sourceTag: 'type:feature', notDependOnLibsWithTags: ['type:data'] }
  ]
}]
```

```js
'modular-boundaries/modular-boundaries': ['error', {
  depConstraints: [
    { sourceTag: 'type:feature', bannedExternalImports: ['moment'] }
  ],
  checkUndeclaredDependencies: false
}]
```

When `depConstraints` is non-empty, a project that matches none of its entries cannot import other projects (`projectWithoutTagsCannotHaveDependencies`). Turborepo and moon constraints do not count for this check.

### `allow`

Import specifiers matching a pattern are never checked.

```js
'modular-boundaries/modular-boundaries': ['error', {
  depConstraints: [
    { sourceTag: 'type:feature', onlyDependOnLibsWithTags: ['type:ui'] }
  ],
  allow: ['@ws/*']
}]
```

### `ignoredCircularDependencies`

Unordered pairs of project id patterns. Both directed edges between matching projects are removed before the cycle check.

```js
'modular-boundaries/modular-boundaries': ['error', {
  ignoredCircularDependencies: [['@c/a', '@c/d']]
}]
```

### `checkCircularDependencies` and `checkUndeclaredDependencies`

`checkCircularDependencies: false` turns off the cycle check, and the project graph is never built. `checkUndeclaredDependencies: false` turns off `undeclaredDependency` and `undeclaredAliasDependency`.

```js
'modular-boundaries/modular-boundaries': ['error', {
  checkCircularDependencies: false
}]
```

### `configSources`

Turn off constraints read from `turbo.json` or `.moon/workspace.yml`.

```js
'modular-boundaries/modular-boundaries': ['error', {
  configSources: { turbo: false }
}]
```

## Checks

Each import gets at most one report. The checks run in this order and stop at the first report:

| #   | Reports when                                                                                                                                                                                              | `messageId`                                                                                     |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| 1   | a relative or absolute import lands in another project                                                                                                                                                    | `noRelativeOrAbsoluteImportsAcrossLibraries`                                                    |
| 2   | a project imports itself by package name or path alias                                                                                                                                                    | `noSelfCircularDependencies`                                                                    |
| 3   | an npm import is banned, or not allowed, by a matching constraint                                                                                                                                         | `bannedExternalImportsViolation`                                                                |
| 4   | an npm package, or a workspace package imported by name from a project with its own `package.json`, is not declared there (nor its `@types/` package); projects without a `package.json` use the root one | `undeclaredDependency`                                                                          |
| 4   | an import through a `paths` alias lands in a workspace package that the importing project, which has its own `package.json`, declares neither by package name nor by the alias                            | `undeclaredAliasDependency`                                                                     |
| 5   | the imported project can reach the importing project in the project graph                                                                                                                                 | `noCircularDependencies`                                                                        |
| 6   | a tag of either project is named by no constraint and looks like a typo of a tag that one names                                                                                                           | `mistypedTag`                                                                                   |
| 7   | `depConstraints` is non-empty and none of its entries matches the importing project                                                                                                                       | `projectWithoutTagsCannotHaveDependencies`                                                      |
| 8   | a matching constraint fails                                                                                                                                                                               | `onlyTagsConstraintViolation`, `emptyOnlyTagsConstraintViolation`, `notTagsConstraintViolation` |

`mistypedTag` exists because a wrong tag switches the constraints off without a sign: with `type:lib` in `depConstraints`, a project tagged `type:libb` matches only the `*` entry. A tag counts as a typo when it differs from the known tag in letter case, by one letter more or less, or by two swapped neighbours. A tag that is unlike every known tag is not reported, because a workspace may use tags that no constraint needs. Name such a tag in a constraint, for example with a wildcard such as `type:*`, when a report is wrong. The report comes once per file for each project with a wrong tag, not once per import. It comes before the checks 7 and 8, which a wrong tag misleads, so they report nothing about that project until the tag is correct. It repeats in the other files of that project, so that the result of a file does not depend on which files ESLint read before it.

A malformed workspace file, or two projects with the same id or package name, is reported as `workspaceConfigError` on line 1 of every linted file in the workspace.

Imports are resolved by: relative path; workspace package name; `compilerOptions.paths` in the root `tsconfig.base.json`, else `tsconfig.json`; otherwise an npm package by specifier shape. `node:` and built-in modules, `#` subpath imports, URL schemes and unresolved aliases are skipped. So is an alias whose target is in no project, because no `package.json` owns that file.

With `eslint --cache`, ESLint does not re-lint unchanged files, so a cycle or `workspaceConfigError` caused by editing one file is not reported in other, unchanged files until they are linted again. Nx's `enforce-module-boundaries` has the same limit.

## Pattern dialects

Each pattern kind follows the tool whose config it comes from:

| Used for                                                                                    | Dialect                                                                                                                                                                             |
| ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Workspace globs (pnpm, npm, moon), `.nxignore` lines                                        | `*` is one path segment, `**` any depth, `{a,b}` alternatives; in workspace globs a leading `!` excludes                                                                            |
| Tags in `sourceTag`, `allSourceTags`, `onlyDependOnLibsWithTags`, `notDependOnLibsWithTags` | Nx `hasTag`: `*` matches any project, including an untagged one; `/.../` is a regular expression; a pattern containing `*` is a wildcard; anything else is exact                    |
| `bannedExternalImports`, `allowedExternalImports`, `ignoredCircularDependencies`            | Nx `mapGlobToRegExp`: `*` is any text and the rest is a regular expression, unescaped, so `.` matches any character                                                                 |
| `allow`                                                                                     | Nx `matchImportWithWildcard`: a `/**` suffix is a prefix match, a `/*` suffix is one more segment, an inner `/**/` matches prefix and suffix, anything else is a regular expression |

External patterns match the full specifier, so `@nestjs/*` matches `@nestjs/common/testing`.

## Differences from Nx

- `notDependOnLibsWithTags` is checked on direct imports only. Nx also checks transitive dependencies. The same holds for Turborepo `boundaries`, which Turborepo also applies to dependencies of dependencies.
- `undeclaredDependency` and `undeclaredAliasDependency` do not exist in this Nx rule (Nx has them in the separate `@nx/dependency-checks` rule). Turn them off with `checkUndeclaredDependencies: false` for strict parity. This package's counterpart to `@nx/dependency-checks` is the [`dependency-checks`](#dependency-checks) rule.
- The project graph has import edges only. Nx also adds edges from `package.json` workspace dependencies and `implicitDependencies`. The graph also over-approximates imports: it reads specifiers with the TypeScript scanner, so it also sees the static prefix of `import('./x' + y)` and `declare module 'x'` names. A method named `require`, as in `cache.require('x')`, is not an import. It still counts as one when the object before `.require` mentions a name that can load modules, in any letter case: a name that ends in `module` or `window`, or `main`, `parent`, `top`, `self`, `global`, `globalThis`, `defaultView`, `opener`, `remote`, `nw` or `import.meta`. So `(window as any).require('x')` is an import, and so is `this.parent.require('x')`.
- `ignoredCircularDependencies` removes the matching edges before the reachability check. Nx ignores a cycle when any consecutive pair on the shortest path matches.
- Nx-only options (`enforceBuildableLibDependency`, `buildTargets`, `checkNestedExternalImports`, `checkDynamicDependenciesExceptions`, `banTransitiveDependencies`, `allowCircularSelfDependency`) are rejected, not ignored.
- Projects come from workspace files, not the Nx project graph. Projects that exist only through Nx inference plugins (no `project.json` and no `package.json`) are not found.
- `ignoredCircularDependencies` patterns use `mapGlobToRegExp` on project ids. Nx uses `findMatchingProjects` (minimatch, `tag:` and directory forms, `!` excludes).
- Relative or absolute imports that land in no project are skipped. Nx reports them as `noRelativeOrAbsoluteExternals`.
- `libs/...` and `apps/...` specifiers are not treated as absolute project imports, as Nx's workspace layout does.
- Angular secondary entry points get no exemption from the self-import check.
- `require.resolve` is not checked. `TSImportEqualsDeclaration`, `TSImportType` and expression-free template literals are, which Nx does not visit.
- npm targets are recognized by specifier shape, not by lockfile entries.
- `.nxignore` lines are anchored at the workspace root, not full gitignore semantics (a slash-less pattern does not match at any depth).

Not supported: folder-level tags (use `eslint-plugin-boundaries`), moon `enforceLayerRelationships`, and Turborepo `// @boundaries-ignore` comments (use `eslint-disable` comments).

The named `modularBoundariesRule` export is for composed plugin registries.

## dependency-checks

`modular-boundaries/dependency-checks` lints a workspace project's own `package.json` against the project's imports, the installed packages and the pnpm catalogs. It needs `@eslint/json` to parse the file:

```sh
pnpm add -D @eslint/json
```

```js
// eslint.config.js
import json from '@eslint/json';
import modularBoundaries from '@lint-suite/eslint-modular-boundaries';

export default [
  {
    files: ['**/package.json'],
    language: 'json/json',
    plugins: { json, 'modular-boundaries': modularBoundaries },
    rules: { 'modular-boundaries/dependency-checks': 'error' }
  }
];
```

The rule checks a `package.json` only when its directory is the root of a workspace project with its own `package.json`. The workspace root `package.json`, files outside a workspace and files with any other name are skipped. Workspaces and projects are found as in [Workspaces and projects](#workspaces-and-projects).

The named `dependencyChecksRule` export is for composed plugin registries.

### Options

| Option                      | Type       | Default                                                  | Effect                                                    |
| --------------------------- | ---------- | -------------------------------------------------------- | --------------------------------------------------------- |
| `checkMissingDependencies`  | `boolean`  | `true`                                                   | turns `missingDependency` on or off                       |
| `checkObsoleteDependencies` | `boolean`  | `true`                                                   | turns `unusedDependency` on or off                        |
| `checkVersionMismatches`    | `boolean`  | `true`                                                   | turns `versionMismatch` on or off                         |
| `checkCatalogs`             | `boolean`  | `true`                                                   | turns `missingCatalogEntry` and `preferCatalog` on or off |
| `ignoredDependencies`       | `string[]` | `[]`                                                     | package names no check reports                            |
| `ignoredFiles`              | `string[]` | `['**/fixtures/**', '**/__fixtures__/**', '**/dist/**']` | source files whose imports do not count as uses           |
| `workspaceRoot`             | `string`   | found by search                                          | as in [`modular-boundaries`](#options)                    |

Unknown options are an ESLint configuration error.

- `ignoredDependencies`: `*` matches any run of characters, `/` included, so `@types/*` matches `@types/node`. Other patterns are exact.
- `ignoredFiles`: globs matched against the file path relative to the workspace root, `/`-separated. A given array replaces the default; repeat the default entries to extend it.
- `checkCatalogs: false` does not stop the `missingDependency` fix from writing `catalog:` references.

### What counts

- Used packages: imports resolved as `modular-boundaries` resolves them. An npm package counts by name; a workspace package counts when another project imports it by its package name or through a tsconfig path alias. The alias counts as the package that its target file is in, or as itself when the project declares the alias name.
- `import.meta.resolve('x')` and `require.resolve('x')` with a string literal also count as uses of `x`, for this rule only. The calls are found by parsing the file, so text in a comment or a string does not count, and neither does a variable or substituted template argument.
- Bundled private packages: a published package cannot depend on a package with `"private": true` at run time, so that code must be bundled. When a package that is not private imports a private workspace package by its package name or a path alias, the private package's imports, and those of the private packages it imports, count as used for `unusedDependency`. Imports in test files and in config files outside `src` do not count here. `missingDependency` does not look through private packages, so it never asks for a dependency only they import.
- Catalogs: read from `pnpm-workspace.yaml` only. The default catalog is the top-level `catalog`, else `catalogs.default`; `catalog:` and `catalog:default` both refer to it. A named catalog `catalogs.<n>` is `catalog:<n>`.
- Catalog choice: the default catalog when it lists the package, else the one named catalog that lists it, else none.
- Installed version: from the nearest `node_modules/<name>/package.json`, searching from the project root up to the workspace root.
- Spec kinds: `catalog:...` is a catalog spec; `workspace:...` is a workspace spec; `npm:`, `file:`, `link:`, `portal:`, `patch:`, `git+`, `git:`, `github:`, `http://`, `https://`, `<user>/<repo>` and strings that are not a semver range (`latest`, dist-tags) are other protocols; a valid semver range is a raw range.

### Checks

Every check skips `ignoredDependencies`, and each reports on its own, so a raw range can get both `versionMismatch` and `preferCatalog`.

| `messageId`           | Reports when                                                                                                   | Fix                                      |
| --------------------- | -------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| `missingDependency`   | a used package is declared in none of the four dependency sections, nor is its `@types/` package               | autofix: inserts an entry (below)        |
| `unusedDependency`    | a `dependencies` or `optionalDependencies` entry is never imported; `@types/x` counts as used when `x` is used | suggestion: removes the entry            |
| `versionMismatch`     | the installed version does not satisfy a raw range                                                             | suggestion: `"^<installed>"`             |
| `missingCatalogEntry` | a catalog spec names a catalog that does not exist or does not list the package                                | none                                     |
| `preferCatalog`       | a raw range is used for a package a catalog lists                                                              | autofix: the chosen catalog spec, if any |

`missingDependency` is reported once per package on the `dependencies` key (else the root object) and names the first importing file. Its fix:

- goes to `devDependencies` when every importer is a test or tool config file (a `*.spec.*` or `*.test.*` name, a `test` or `__tests__` directory under the project root, or a `*.config.*` name outside `src`), else to `dependencies`. A config file under `src`, such as Angular's `app.config.ts`, counts as app code;
- writes `workspace:*` for a workspace package in a pnpm workspace (in other workspaces there is no fix), else the chosen catalog spec, else `^<installed version>`;
- inserts the entry before the first entry with a greater name (code-unit order), else after the last one, copying the indentation;
- is not offered when the target section is missing or empty, or no spec can be chosen.

`@types/babel__core` counts as the `@types/` package of `@babel/core`.

Removing an unused entry is a suggestion, never applied by `--fix`, because some uses cannot be seen: a plugin named in a settings object, a variable specifier. List those in `ignoredDependencies`.

Which spec kinds and sections each check looks at:

| Check                 | Sections                                                  | raw range                          | catalog | workspace | other protocol |
| --------------------- | --------------------------------------------------------- | ---------------------------------- | ------- | --------- | -------------- |
| `missingDependency`   | all four count as declared                                | yes                                | yes     | yes       | yes            |
| `unusedDependency`    | `dependencies`, `optionalDependencies`                    | yes                                | yes     | yes       | yes            |
| `versionMismatch`     | `dependencies`, `devDependencies`, `optionalDependencies` | yes, when the version is installed | no      | no        | no             |
| `missingCatalogEntry` | all four                                                  | no                                 | yes     | no        | no             |
| `preferCatalog`       | `dependencies`, `devDependencies`, `optionalDependencies` | yes                                | no      | no        | no             |

The four sections are `dependencies`, `devDependencies`, `peerDependencies` and `optionalDependencies`. Catalog checks run only with a `pnpm-workspace.yaml`.

`modular-boundaries`'s own `undeclaredDependency` also reports undeclared packages. The overlap is on purpose: `undeclaredDependency` reports at the import, `missingDependency` reports in `package.json` and can fix it.
