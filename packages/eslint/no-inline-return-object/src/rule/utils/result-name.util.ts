import { isReservedWord } from '@lint-suite/rule-internals/utils/reserved-word.util.ts';
import { TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

type Place = {
  readonly scope: TSESLint.Scope.Scope;
  /** The node whose code can see the new constant. */
  readonly block: TSESTree.Node;
  readonly objectExpression: TSESTree.ObjectExpression;
  readonly sourceCode: TSESLint.SourceCode;
};

const FALLBACK_NAME = 'result';

/** The first letter of `Status`, or the abbreviation that `HTMLPage` starts with. */
const LEADING_CAPITALS = /^(?:[A-Z]+(?=[A-Z][a-z])|[A-Z]+$|[A-Z])/u;

const isInside = (inner: TSESTree.Node, outer: TSESTree.Node): boolean => {
  return inner.range[0] >= outer.range[0] && inner.range[1] <= outer.range[1];
};

const variableIn = (name: string, scope: TSESLint.Scope.Scope | null): TSESLint.Scope.Variable | null => {
  if (scope === null) return null;

  return scope.set.get(name) ?? variableIn(name, scope.upper);
};

/** Whether a new constant `name` clashes with a variable, hides one from the code in `block`, or is hidden in the object. */
const isTaken = (name: string, { scope, block, objectExpression, sourceCode }: Place): boolean => {
  const visible = variableIn(name, scope);

  if (visible !== null) return true;

  const undeclared = sourceCode.scopeManager?.globalScope?.through ?? [];
  const isRead = undeclared.some(({ identifier }) => identifier.name === name && isInside(identifier, block));

  if (isRead) return true;

  const scopes = sourceCode.scopeManager?.scopes ?? [];

  return scopes.some((inner) => inner.set.has(name) && isInside(inner.block, objectExpression));
};

/** `status` for a type `Status` that the file declares or imports. Built-in types such as `Partial` say too little. */
const nameFromType = (type: TSESTree.TypeNode | null, scope: TSESLint.Scope.Scope): string | null => {
  if (type?.type !== TSESTree.AST_NODE_TYPES.TSTypeReference) return null;

  if (type.typeName.type !== TSESTree.AST_NODE_TYPES.Identifier) return null;

  const typeName = type.typeName.name;
  const variable = variableIn(typeName, scope);
  const declarations = variable?.defs ?? [];
  const name = typeName.replace(LEADING_CAPITALS, (capitals) => capitals.toLowerCase());
  const isReserved = isReservedWord(name);

  // One letter is the name of a type parameter, such as `T`.
  if (declarations.length === 0 || typeName.length === 1 || isReserved) return null;

  return name;
};

/** The name for the new constant: from its type, else `result`. `null` when both are in use. */
export const resultName = (type: TSESTree.TypeNode | null, place: Place): string | null => {
  const typeName = nameFromType(type, place.scope);
  const candidates = [typeName, FALLBACK_NAME];
  const free = candidates.find((name) => name !== null && !isTaken(name, place));

  return free ?? null;
};
