import { sourcePath, workspacePath } from '@lint-suite/rule-internals/file-path.ts';
import { ESLintUtils } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import { meta } from './common/layer-packages.const.ts';
import type { FilePlace, MessageIds, Options, PackageEntry, UsedName } from './common/layer-packages.type.ts';
import { isCheckedFile, layerOf } from './utils/file-place.util.ts';
import { importedNames, nameText } from './utils/imported-names.util.ts';
import { allowedPlaces, isAllowedIn } from './utils/package-entry.util.ts';
import { quotedList } from './utils/quoted-list.util.ts';

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/layer-packages#readme'
);

/** `undefined` for a file that the rule does not check. */
const checkedPlaceOf = (filename: string, cwd: string): FilePlace | undefined => {
  const path = workspacePath(filename, cwd);
  const isChecked = isCheckedFile(path);

  if (!isChecked) return undefined;

  const layer = layerOf(sourcePath(filename, cwd));
  const place: FilePlace = { path, layer };

  return place;
};

export default createRule<Options, MessageIds>({
  name: 'layer-packages',
  meta,
  create(context, [{ packages }]) {
    const { cwd, filename, sourceCode } = context;

    /** The entries of the package whose names this file may not import. */
    const closedEntriesOf = (source: string): PackageEntry[] => {
      const entries = Object.hasOwn(packages, source) ? packages[source] : undefined;

      if (!entries) return [];

      const place = checkedPlaceOf(filename, cwd);

      if (!place) return [];

      return entries.filter((entry) => !isAllowedIn(entry, place));
    };

    const checkName = ({ name, node }: UsedName, source: string, entries: PackageEntry[]): void => {
      const entry = entries.find(({ names }) => names.includes(name));

      if (!entry) return;

      const places = allowedPlaces(entry);
      const advice = entry.message === undefined ? '' : ` ${entry.message}`;
      const data = { name, source, places, advice };

      context.report({ node, messageId: 'misplacedImport', data });
    };

    const listeners: TSESLint.RuleListener = {
      ImportDeclaration(node): void {
        const source = node.source.value;
        const entries = closedEntriesOf(source);

        if (entries.length === 0) return;

        for (const used of importedNames(node, sourceCode)) checkName(used, source, entries);
      },
      ExportNamedDeclaration(node): void {
        if (!node.source) return;

        const source = node.source.value;
        const entries = closedEntriesOf(source);

        for (const specifier of node.specifiers) {
          const name = nameText(specifier.local);

          if (name !== undefined) checkName({ name, node: specifier }, source, entries);
        }
      },
      ExportAllDeclaration(node): void {
        const source = node.source.value;
        const closedNames = closedEntriesOf(source).flatMap(({ names }) => names);

        if (closedNames.length === 0) return;

        const names = quotedList(closedNames, 'and');
        const data = { source, names };

        context.report({ node, messageId: 'misplacedPackage', data });
      }
    };

    return listeners;
  }
});
