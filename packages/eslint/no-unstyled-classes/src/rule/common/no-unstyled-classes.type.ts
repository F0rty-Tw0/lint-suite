import type { ParseSourceSpan } from '@angular/compiler';

import type { ClassMatcher } from '@lint-suite/rule-internals/common/class-usage.type.ts';
import type { TSESTree } from '@typescript-eslint/utils';

export type RuleOptions = {
  readonly ignoreClassPatterns: string[];
  readonly globalStyles: string[];
};

export type MessageIds = 'unstyledClass';

type FileStylesheet = {
  readonly kind: 'file';
  readonly path: string;
};

type InlineStylesheet = {
  readonly kind: 'inline';
  readonly source: string;
  readonly path: string;
};

export type StylesheetSource = FileStylesheet | InlineStylesheet;

export type StylesheetEntry = {
  readonly classes: string[];
  readonly patterns: string[];
  readonly imports: string[];
};

export type StylesheetClasses = {
  readonly has: ClassMatcher;
  readonly size: number;
};

export type StylesheetLookup = () => StylesheetClasses;

export type BuildTarget = {
  readonly name: string;
  readonly settings: Record<string, unknown>;
};

export type ProjectManifest = {
  readonly isLibrary: boolean;
  readonly targets: BuildTarget[];
};

export type BuildStyles = {
  readonly styles: string[];
  readonly includePaths: string[];
};

export type AngularProject = {
  readonly root: string;
  readonly manifest: ProjectManifest;
};

export type AngularWorkspace = {
  readonly root: string;
  readonly projects: AngularProject[];
};

/** The styles and include paths that the build of one project names, as absolute paths that exist. */
export type BuildSettings = {
  readonly isLibrary: boolean;
  readonly styles: string[];
  readonly includePaths: string[];
};

export type TemplateParserServices = {
  readonly convertNodeSourceSpanToLoc: (span: ParseSourceSpan) => TSESTree.SourceLocation;
};
