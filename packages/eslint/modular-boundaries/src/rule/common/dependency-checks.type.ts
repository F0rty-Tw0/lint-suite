export type DependencyChecksOptions = {
  readonly checkMissingDependencies?: boolean;
  readonly checkObsoleteDependencies?: boolean;
  readonly checkVersionMismatches?: boolean;
  readonly checkCatalogs?: boolean;
  ignoredDependencies?: string[];
  ignoredFiles?: string[];
  readonly workspaceRoot?: string;
};

export type DependencyChecksMessageIds =
  | 'missingDependency'
  | 'unusedDependency'
  | 'versionMismatch'
  | 'useInstalledVersion'
  | 'missingCatalogEntry'
  | 'preferCatalog';
