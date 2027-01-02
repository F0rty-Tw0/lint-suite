import type { DependenciesRuleOptions } from '@boundaries/config';
import type { TSESTree } from '@typescript-eslint/utils';

export type BarrelLayersOptions = {
  readonly policies: NonNullable<DependenciesRuleOptions['policies']>;
};

/** The schema demands the options, but a rule cannot have them as a default. */
export type Options = [options?: BarrelLayersOptions];

export type MessageIds = 'forbiddenLayer';

/** A name that is read from a module, with the members that are read from it: `['ns', 'X']` for `ns.X`. */
export type UsedName = {
  readonly node: TSESTree.Node;
  readonly path: string[];
  /** What the file reads from the name. Needed only when the name turns out to be a namespace. */
  readonly members?: () => UsedName[];
};

type ImportKind = 'type' | 'value';
type ImportNodeKind = 'dynamic-import' | 'export' | 'import' | 'require';

/** One import or export with a source, described as `boundaries/dependencies` describes it. */
export type ImportStatement = {
  readonly sourceNode: TSESTree.Node;
  readonly kind: ImportKind;
  readonly nodeKind: ImportNodeKind;
  readonly specifiers: string[];
  /** The names that it takes from `target`, the file that its source means. */
  readonly usedNames: (target: string) => UsedName[];
};

export type ImportSite = {
  readonly from: string;
  readonly source: string;
  readonly kind: ImportKind;
  readonly nodeKind: ImportNodeKind;
};

type ImportSpecifiers = {
  readonly specifiers: string[];
};

export type JudgedImport = ImportSite & ImportSpecifiers;

export type ImportVerdict = {
  readonly isForbidden: boolean;
  /** The layer of the importing file. `undefined` for a file in no layer. */
  readonly importerLayer: string | undefined;
  /** The layer of the imported file. */
  readonly layer: string | undefined;
  /** The file categories that the deciding policy names. Empty when it looks at the layer. */
  readonly categories: string[];
};

/** The verdict for an import of `names` from `file`. */
export type ImportJudge = (file: string, names: string[]) => ImportVerdict;
