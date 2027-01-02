import type { TSESLint, TSESTree } from '@typescript-eslint/utils';

export type Options = [];

export type MessageIds = 'movable' | 'movableWithArguments' | 'movableWithTypes';

export type FunctionNode = TSESTree.FunctionDeclaration | TSESTree.FunctionExpression | TSESTree.ArrowFunctionExpression;

export type NamedFunction = {
  readonly node: FunctionNode;
  /** The name that other code uses: of the declaration, or of the variable that holds the function. */
  readonly id: TSESTree.Identifier;
};

export type OuterNames = {
  /** Everything from around the function: values, types, and what those types need. */
  readonly names: TSESLint.Scope.Variable[];
  /** The names that the code of the function uses as a value, so an argument can replace them. */
  readonly values: TSESLint.Scope.Variable[];
  /** The values that only a type uses, or that a local type needs, so no argument can replace them. */
  readonly typed: TSESLint.Scope.Variable[];
};
