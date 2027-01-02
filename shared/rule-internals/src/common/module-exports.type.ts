/** Where an exported name comes from. `name` is `null` for the whole module, as in `export * as ns`. */
export type ReExport = {
  readonly source: string;
  readonly name: string | null;
};

export type ExportedName = {
  readonly name: string;
  /** `null` when the file declares the name itself. */
  readonly from: ReExport | null;
};

/** What a file exports. It is written to the disk cache, so it must survive JSON. */
export type ExportTable = {
  readonly names: ExportedName[];
  /** The sources of `export * from`. */
  readonly stars: string[];
};

export type ExportOrigin = {
  /** The name as it is read from the barrel: `X`, or `ns.X` for a name inside an exported namespace. */
  readonly name: string;
  readonly file: string;
  /** Whether the name stands for the whole module `file`. */
  readonly isNamespace: boolean;
};
