export type Options = [];

export type MessageIds = 'crossSliceImport' | 'shellImport';

export type SlicePlace = {
  /** The folder that holds the slices, with a slash at its end. */
  readonly container: string;
  readonly name: string;
  /** The path of the file inside its folder. */
  readonly rest: string;
};

export type FolderTarget = {
  readonly name: string;
  readonly isFolderItself: boolean;
};

export type SliceFolders = {
  readonly slices: ReadonlySet<string>;
  /** Names of the files next to the slices, without their extension. */
  readonly modules: ReadonlySet<string>;
};
