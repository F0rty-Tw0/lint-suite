import { ESLintUtils, TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import { SHELL_FOLDER, meta } from './common/no-cross-slice-import.const.ts';
import type { FolderTarget, MessageIds, Options, SliceFolders, SlicePlace } from './common/no-cross-slice-import.type.ts';
import { sliceFoldersIn } from './slice-folders.ts';
import { folderBelow, importedPath, slicePlaceOf } from './utils/slice-paths.util.ts';

type SourceNode = TSESTree.Node | null;

const TEST_FILE =
  /(?:^|\/)(?:test|tests|testing|e2e|__tests__|__mocks__)\/|\.(?:spec|test|e2e|e2e-spec|stories|story|stub|mock)\.[^/]+$/;

const createRule = ESLintUtils.RuleCreator(
  () => 'https://github.com/F0rty-Tw0/lint-suite/tree/master/packages/eslint/no-cross-slice-import#readme'
);

const textOf = (node: SourceNode): unknown => {
  if (node?.type === TSESTree.AST_NODE_TYPES.Literal) return node.value;

  if (node?.type !== TSESTree.AST_NODE_TYPES.TemplateLiteral || node.expressions.length > 0) return undefined;

  return node.quasis[0]?.value.cooked;
};

const relativeSourceOf = (node: SourceNode): string | undefined => {
  const value = textOf(node);
  const isRelative = typeof value === 'string' && value.startsWith('.');

  return isRelative ? value : undefined;
};

/** The place of a file that has rules to follow: in a slice, with another slice next to it, and not a test. */
const checkedPlaceOf = (filename: string): SlicePlace | undefined => {
  const place = slicePlaceOf(filename);

  if (!place) return undefined;

  const isTest = TEST_FILE.test(place.rest);

  if (isTest) return undefined;

  const { slices } = sliceFoldersIn(place.container);
  const isInSlice = slices.has(place.name) && slices.size > 1;

  return isInSlice ? place : undefined;
};

const messageIdFor = (target: FolderTarget, folders: SliceFolders): MessageIds | undefined => {
  const { name, isFolderItself } = target;
  const isNameOfFile = folders.modules.has(name);

  if (isFolderItself && isNameOfFile) return undefined;

  if (name === SHELL_FOLDER) return 'shellImport';

  return folders.slices.has(name) ? 'crossSliceImport' : undefined;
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

      const messageId = messageIdFor(target, sliceFoldersIn(container));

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
