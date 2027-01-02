import { TEST_CODE_PATH } from '@lint-suite/rule-internals/common/test-folder.const.ts';
import { literalText } from '@lint-suite/rule-internals/utils/literal-text.util.ts';
import { ESLintUtils } from '@typescript-eslint/utils';
import type { TSESLint, TSESTree } from '@typescript-eslint/utils';

import { SHELL_FOLDER, meta } from './common/no-cross-slice-import.const.ts';
import type { FolderTarget, MessageIds, Options, SliceFolders, SlicePlace } from './common/no-cross-slice-import.type.ts';
import { isFileTarget, sliceFoldersIn } from './slice-folders.ts';
import { importedSlicesOf } from './slice-imports.ts';
import { folderBelow, importedPath, slicePlaceOf } from './utils/slice-paths.util.ts';

type SourceNode = TSESTree.Node | null;

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-cross-slice-import#readme'
);

const relativeSourceOf = (node: SourceNode): string | undefined => {
  const text = literalText(node);
  const isRelative = text?.startsWith('.');

  return isRelative ? text : undefined;
};

/** The place of a file that has rules to follow: in a slice, with another slice next to it, and not a test. */
const checkedPlaceOf = (filename: string): SlicePlace | undefined => {
  const place = slicePlaceOf(filename);

  if (!place) return undefined;

  const isTest = TEST_CODE_PATH.test(place.rest);

  if (isTest) return undefined;

  const { slices } = sliceFoldersIn(place.container);
  const isInSlice = slices.has(place.name) && slices.size > 1;

  return isInSlice ? place : undefined;
};

const appMessageIdFor = ({ name }: FolderTarget, folders: SliceFolders): MessageIds | undefined => {
  if (name === SHELL_FOLDER) return 'shellImport';

  return folders.slices.has(name) ? 'crossSliceImport' : undefined;
};

/** In a library, slices build on each other. Only two that import each other can't change on their own. */
const libraryMessageIdFor = ({ container, name: source }: SlicePlace, { name }: FolderTarget): MessageIds | undefined => {
  const { slices } = sliceFoldersIn(container);
  const isSlice = slices.has(name);

  if (!isSlice) return undefined;

  const isMutual = importedSlicesOf(`${container}${name}`).has(source);

  return isMutual ? 'mutualSliceImport' : undefined;
};

const messageIdFor = (place: SlicePlace, target: FolderTarget): MessageIds | undefined => {
  const isFile = isFileTarget(place.container, target);

  if (isFile) return undefined;

  if (place.isLibrary) return libraryMessageIdFor(place, target);

  const folders = sliceFoldersIn(place.container);

  return appMessageIdFor(target, folders);
};

export default createRule<Options, MessageIds>({
  name: 'no-cross-slice-import',
  meta,
  create(context) {
    const { filename } = context;
    const place = checkedPlaceOf(filename);
    const noListeners: TSESLint.RuleListener = {};

    if (!place) return noListeners;

    const { container, name: source } = place;

    const checkSource = (node: SourceNode): void => {
      const specifier = relativeSourceOf(node);

      if (!node || specifier === undefined) return;

      const target = folderBelow(container, importedPath(filename, specifier));

      if (!target || target.name === source) return;

      const messageId = messageIdFor(place, target);

      if (!messageId) return;

      const data = { source, target: target.name };

      context.report({ node, messageId, data });
    };

    const listeners: TSESLint.RuleListener = {
      ImportDeclaration(node): void {
        checkSource(node.source);
      },
      ExportNamedDeclaration(node): void {
        checkSource(node.source);
      },
      ExportAllDeclaration(node): void {
        checkSource(node.source);
      },
      ImportExpression(node): void {
        checkSource(node.source);
      },
      TSImportType(node): void {
        checkSource(node.source);
      },
      TSExternalModuleReference(node): void {
        checkSource(node.expression);
      }
    };

    return listeners;
  }
});
