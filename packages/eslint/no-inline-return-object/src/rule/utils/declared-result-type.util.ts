import { TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

type FunctionNode = TSESTree.ArrowFunctionExpression | TSESTree.FunctionDeclaration | TSESTree.FunctionExpression;

const isFunction = (node: TSESTree.Node): node is FunctionNode => {
  return (
    node.type === TSESTree.AST_NODE_TYPES.ArrowFunctionExpression ||
    node.type === TSESTree.AST_NODE_TYPES.FunctionDeclaration ||
    node.type === TSESTree.AST_NODE_TYPES.FunctionExpression
  );
};

/** The parent of the program is `null` at run time, so a top-level `return` ends there. */
const nearestFunction = (node: TSESTree.Node | null | undefined): FunctionNode | null => {
  if (!node) return null;

  if (isFunction(node)) return node;

  return nearestFunction(node.parent);
};

/** `T` in `Promise<T>`, also when `T` is a `Promise` itself, because `await` unwraps every one. */
const promisedType = (type: TSESTree.TypeNode): TSESTree.TypeNode | null => {
  if (type.type !== TSESTree.AST_NODE_TYPES.TSTypeReference) return null;

  const { typeName, typeArguments } = type;
  const isPromise = typeName.type === TSESTree.AST_NODE_TYPES.Identifier && typeName.name === 'Promise';

  if (!isPromise) return null;

  const promised = typeArguments?.params[0];

  if (promised === undefined) return null;

  return promisedType(promised) ?? promised;
};

const resultType = (owner: FunctionNode): TSESTree.TypeNode | null => {
  const declared = owner.returnType?.typeAnnotation ?? null;

  if (declared === null || owner.generator) return null;

  // `x is T` is not the type of a value.
  if (declared.type === TSESTree.AST_NODE_TYPES.TSTypePredicate) return null;

  if (owner.async) return promisedType(declared);

  return declared;
};

const isDeclaredIn = (variable: TSESLint.Scope.Variable | undefined, body: TSESTree.Node): boolean => {
  const definitions = variable?.defs ?? [];

  return definitions.some(({ node }) => node.range[0] >= body.range[0] && node.range[1] <= body.range[1]);
};

/** Whether the function body declares `name` in a scope that the `return` can see. */
const isShadowed = (name: string, scope: TSESLint.Scope.Scope | null, body: TSESTree.Node): boolean => {
  if (scope === null) return false;

  const variable = scope.set.get(name);
  const isLocal = isDeclaredIn(variable, body);

  return isLocal || isShadowed(name, scope.upper, body);
};

/**
 * The type that the returned object must have, or `null` when the function does not declare it or when it
 * can mean something else at the `return`.
 */
export const declaredResultType = (node: TSESTree.Node, sourceCode: TSESLint.SourceCode): TSESTree.TypeNode | null => {
  const owner = nearestFunction(node);

  if (owner === null) return null;

  const type = resultType(owner);

  if (type === null) return null;

  const tokens = sourceCode.getTokens(type);
  const scope = sourceCode.getScope(node);
  // `typeof x` can be narrower at the `return` than in the signature.
  const isUnstable = tokens.some(({ value }) => value === 'typeof' || isShadowed(value, scope, owner.body));

  return isUnstable ? null : type;
};
