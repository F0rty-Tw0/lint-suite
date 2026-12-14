import type { Project } from './modular-boundaries.type.ts';

/** Per project: package name → importing source files, in code-unit order. */
export type UsedPackages = Map<Project, Map<string, string[]>>;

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
