import type { TSESTree } from '@typescript-eslint/utils';

export type Options = [];

export type MessageIds = 'publicWritableSignal';

export type ClassNode = TSESTree.ClassDeclaration | TSESTree.ClassExpression;

export type FunctionNode = TSESTree.ArrowFunctionExpression | TSESTree.FunctionExpression | TSESTree.TSEmptyBodyFunctionExpression;

/** A name that a package exports. `name` is `null` for the whole package: `import * as ng from '@angular/core'`. */
export type ImportedName = {
  readonly source: string;
  readonly name: string | null;
};

/** The exported names of each package. */
export type PackageNames = ReadonlyMap<string, string[]>;

/** A field, parameter property, getter or method of a class, in the one shape that the rule needs. */
export type ClassMember = {
  /** The name, with `#` for a private name. `null` for a computed one. */
  readonly name: string | null;
  readonly nameNode: TSESTree.Node;
  readonly isPublic: boolean;
  /** The annotation of a field. A getter or method has its return annotation inside `value`. */
  readonly type: TSESTree.TypeNode | undefined;
  /** What the field is set to, or the function of a getter or method. */
  readonly value: TSESTree.Node | null;
};
