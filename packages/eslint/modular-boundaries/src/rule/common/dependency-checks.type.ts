import type { JSONRuleDefinition, JSONRuleVisitor } from '@eslint/json';

import type { Project, WorkspaceModel } from './modular-boundaries.type.ts';

export type MemberNode = Parameters<NonNullable<JSONRuleVisitor['Member']>>[0];

export type DocumentNode = Parameters<NonNullable<JSONRuleVisitor['Document']>>[0];

export type ObjectNode = Parameters<NonNullable<JSONRuleVisitor['Object']>>[0];

export type SpecKind = 'catalog' | 'workspace' | 'raw' | 'other';

export type DependencySection = 'dependencies' | 'devDependencies' | 'peerDependencies' | 'optionalDependencies';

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
  | 'removeDependency'
  | 'versionMismatch'
  | 'useInstalledVersion'
  | 'missingCatalogEntry'
  | 'preferCatalog';

type DependencyChecksTypes = {
  RuleOptions: [DependencyChecksOptions];
  MessageIds: DependencyChecksMessageIds;
};

export type DependencyChecksDefinition = JSONRuleDefinition<DependencyChecksTypes>;

export type DependencyChecksContext = Parameters<DependencyChecksDefinition['create']>[0];

type DependencyChecksReport = Parameters<DependencyChecksContext['report']>[0];

export type DependencyChecksFix = DependencyChecksReport['fix'];

export type DependencyChecksSuggestion = NonNullable<DependencyChecksReport['suggest']>[number];

export type DependencyChecksFixer = NonNullable<DependencyChecksSuggestion['fix']>;

export type DependencyChecksVisitor = ReturnType<DependencyChecksDefinition['create']>;

export type NameMatcher = (name: string) => boolean;

/**
 * What one check needs: the linted project, its root object, its declared entries, the packages it uses, and the ones
 * it uses only through bundled private packages.
 */
export type DependencyCheck = {
  readonly context: DependencyChecksContext;
  readonly model: WorkspaceModel;
  readonly project: Project;
  readonly root: ObjectNode;
  readonly entries: DeclaredEntry[];
  readonly used: Map<string, string[]>;
  readonly bundled: Set<string>;
  readonly isIgnored: NameMatcher;
};

/** Which version checks run. */
export type VersionToggles = {
  readonly isMismatchOn: boolean;
  readonly isCatalogOn: boolean;
};

/** Start and end offsets in the source text. */
export type TextRange = [number, number];

/** An object's range and its members' ranges, in source order. */
export type ObjectRanges = {
  readonly range: TextRange;
  readonly members: TextRange[];
};

export type TextEdit = { readonly range: TextRange; readonly text: string };
