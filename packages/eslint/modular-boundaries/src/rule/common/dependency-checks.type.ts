import type { JSONRuleVisitor } from '@eslint/json';

import type { Project } from './modular-boundaries.type.ts';

export type MemberNode = Parameters<NonNullable<JSONRuleVisitor['Member']>>[0];

export type ObjectNode = Parameters<NonNullable<JSONRuleVisitor['Object']>>[0];

export type SpecKind = 'catalog' | 'workspace' | 'raw' | 'other';

export type DependencySection =
  | 'dependencies'
  | 'devDependencies'
  | 'peerDependencies'
  | 'optionalDependencies';

/** One dependency of a linted package.json; `spec` is `undefined` when not a string. */
export type DeclaredEntry = {
  readonly name: string;
  readonly spec: string | undefined;
  readonly section: DependencySection;
  readonly member: MemberNode;
};

/** pnpm catalogs: package name → spec, per catalog. */
export type Catalogs = {
  default?: Map<string, string>;
  named: Map<string, Map<string, string>>;
};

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
