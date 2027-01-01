import type { TSESTree } from '@typescript-eslint/utils';

export type PackageEntry = {
  readonly names: string[];
  /** The layer folders that may import the names. A file in no layer folder may import them too. */
  readonly layers?: string[];
  /** The only files that may import the names, as globs below the workspace root. */
  readonly files?: string[];
  /** What to do instead. */
  readonly message?: string;
};

export type PackageTable = Readonly<Record<string, PackageEntry[]>>;

type LayerPackagesOptions = { readonly packages: PackageTable };

export type Options = [LayerPackagesOptions];

export type MessageIds = 'misplacedImport' | 'misplacedPackage';

export type FilePlace = {
  /** The path below the workspace root. */
  readonly path: string;
  /** The layer folder closest to the file, `null` when the file is in none. */
  readonly layer: string | null;
};

export type UsedName = {
  readonly name: string;
  readonly node: TSESTree.Node;
};
