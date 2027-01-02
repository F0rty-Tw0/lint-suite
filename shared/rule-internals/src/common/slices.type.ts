export type SlicePlace = {
  /** The folder that holds the slices, with a slash at its end. */
  readonly container: string;
  /** Whether the container is `src/lib/`, where slices may import each other in one direction. */
  readonly isLibrary: boolean;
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

/** A file in the folder `api/` of an app slice: its `index.ts`, or a file that does not belong there. */
export type ApiFileKind = 'extra' | 'index';
