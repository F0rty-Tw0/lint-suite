# @lint-suite/eslint-component-folder

An ESLint rule for Angular. It gives each component with files of its own a folder of its own. Such a component has up to four files: `.ts`, `.html`, `.scss` and `.spec.ts`. Several of them in one folder are hard to scan. A file is a component's own when it has the same name as the `.ts` file.

## Compatibility

Requires ESLint `^10.17.0` and TypeScript `>=6.0.3 <6.1.0`. The package is built and tested with Node.js 24.

## Installation

```sh
pnpm add -D @lint-suite/eslint-component-folder eslint@^10.17.0 typescript@~6.0.3 typescript-eslint@^8.69.0
```

## Configuration

The plugin does not configure a parser. This flat config parses the TypeScript examples below:

```js
import plugin from '@lint-suite/eslint-component-folder';
import tseslint from 'typescript-eslint';

export default [
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    plugins: { 'component-folder': plugin },
    rules: { 'component-folder/component-folder': 'error' }
  }
];
```

## Options

| Option          | Type      | Default | Meaning                                                                                                  |
| --------------- | --------- | ------- | -------------------------------------------------------------------------------------------------------- |
| `requireFolder` | `boolean` | `false` | Also report a component that is alone directly in its layer folder, such as `feature/verse.component.ts` |

```js
'component-folder/component-folder': ['error', { requireFolder: true }]
```

The rule needs no type information. It has no automatic fix, because a move also changes the imports of other files.

## What it reports

The rule checks a class with `@Component({ … })` whose `templateUrl`, `styleUrl` or `styleUrls` names at least one file with the name of the `.ts` file. The name of a component file is the part before its first dot: `verse-foot.component.ts`, `verse-foot.component.html` and `verse-foot.scss` all give `verse-foot`.

- **Several components in one folder.** Each of them is reported, in a layer folder and outside one. A component whose folder already has its name stays; only the others move.
- **A folder with another name.** Below a layer folder, the folder of a component has the name of its file. `ui/foot/verse-foot.component.ts` is reported although it is alone. Layer folders are `feature`, `data-access`, `domain-logic`, `ui`, `common` and `utils`, below the `src/` folder of the project.

The message names the path that the file should have:

| File                                                 | Message names                                 |
| ---------------------------------------------------- | --------------------------------------------- |
| `ui/verse-foot.component.ts`, beside another one     | `ui/verse-foot/verse-foot.component.ts`       |
| `ui/cards/verse-foot.component.ts`, beside another   | `ui/cards/verse-foot/verse-foot.component.ts` |
| `ui/foot/verse-foot.component.ts`, alone             | `ui/verse-foot/verse-foot.component.ts`       |
| `shell/side.component.ts`, beside `app.component.ts` | `shell/side/side.component.ts`                |

## What is right

- A component that is alone directly in its layer folder, unless `requireFolder` is on.
- A component that is alone in a folder outside a layer, such as `shell/app.component.ts`.
- A child component in a folder beside its parent, or in a folder inside the folder of its parent.
- Folders that group components: `ui/cards/verse-foot/verse-foot.component.ts`.
- Services, directives and components without files of their own beside the folders. They are not counted either.
- Components that only share a style file, such as `bar-chart.component.ts` and `line-chart.component.ts` with `styleUrl: './charts.component.scss'`. A folder for each would hold one file.

## What it does not check

- Test code: `*.spec.*`, `*.test.*`, `*.e2e.*`, `*.e2e-spec.*`, `*.stories.*`, `*.story.*`, `*.stub.*` and `*.mock.*`, and every file below `test/`, `tests/`, `testing/`, `e2e/`, `__tests__/` or `__mocks__/`. Such a file is not counted beside a component.
- A `templateUrl` or style file that is not written as text in the decorator, such as `templateUrl: TEMPLATE`. The component then counts as one without files.
- A template or style file with another name than the `.ts` file, such as `templateUrl: './foot.html'` in `verse-foot.component.ts`, also when no other component uses it.
- `@Component` under another local name, such as `import { Component as NgComponent }` or `@ng.Component`.
- Where the `.html`, `.scss` and `.spec.ts` files are. Move them together with the component.
- Several components with files of their own in one file. They get the same target path, and after that move they are not reported any more.
- Whether the path in the message is free. When a folder only groups components and one component is left directly in it, the message still replaces that folder.

The linted file is read from the editor. The other files of the folder are read from the disk, so a change there counts once it is saved.

## Valid examples

```text
ui/
  card-room.service.ts
  verse-foot/
    verse-foot.component.ts
    verse-foot.component.html
    verse-foot.component.scss
    verse-foot.component.spec.ts
  verse-text/
    verse-text.component.ts
    verse-text.component.html
    verse-line/
      verse-line.component.ts
      verse-line.component.html
```

## Invalid examples

```text
ui/
  verse-foot.component.ts       reported
  verse-foot.component.html
  verse-text.component.ts       reported
  verse-text.component.html
```

```ts
// ui/foot/verse-foot.component.ts
@Component({ selector: 'app-verse-foot', templateUrl: './verse-foot.component.html' })
export class VerseFoot {}
```

The folder `foot/` has another name than the file. Rename it to `verse-foot/`.

The named `componentFolderRule` export is for composed plugin registries.
