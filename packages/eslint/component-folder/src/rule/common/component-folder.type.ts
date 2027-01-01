import type { TSESTree } from '@typescript-eslint/utils';

type ComponentFolderOptions = { readonly requireFolder: boolean };

export type Options = [ComponentFolderOptions];

export type MessageIds = 'severalComponents' | 'folderName';

export type ClassNode = TSESTree.ClassDeclaration | TSESTree.ClassExpression;

export type ComponentPlace = {
  readonly fileName: string;
  /** The file name up to its first dot: the name that the folder must have. */
  readonly name: string;
  /** The folders from the layer folder down to the one that holds the file. Without a layer folder, only the one that holds the file. */
  readonly folders: string[];
  readonly isInLayer: boolean;
};

export type FolderState = {
  /** The folder holds another component with files of its own. */
  readonly isShared: boolean;
  readonly requireFolder: boolean;
};

export type FolderProblem = {
  readonly messageId: MessageIds;
  /** The path that the file should have, from the layer folder on. */
  readonly target: string;
};
