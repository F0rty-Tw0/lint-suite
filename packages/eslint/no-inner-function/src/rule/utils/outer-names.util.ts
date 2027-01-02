import { TSESLint, TSESTree } from '@typescript-eslint/utils';

import type { FunctionNode, NamedFunction, OuterNames } from '../common/no-inner-function.type.ts';
import { isFunctionNode, isInsideFunction } from './named-function.util.ts';

type Definition = TSESLint.Scope.Definition;
type Reference = TSESLint.Scope.Reference;
type Scope = TSESLint.Scope.Scope;
type SourceCode = Readonly<TSESLint.SourceCode>;
type Variable = TSESLint.Scope.Variable;

/** `cart.rate` is a member in the key of a type, and a qualified name in `typeof cart.rate`. */
const NAME_PARTS = new Set<TSESTree.AST_NODE_TYPES>([
  TSESTree.AST_NODE_TYPES.MemberExpression,
  TSESTree.AST_NODE_TYPES.TSQualifiedName
]);

/** The types that name a value: `typeof rate` and `{ [key]: string }`. */
const VALUE_TYPES = new Set<TSESTree.AST_NODE_TYPES>([
  TSESTree.AST_NODE_TYPES.TSMethodSignature,
  TSESTree.AST_NODE_TYPES.TSPropertySignature,
  TSESTree.AST_NODE_TYPES.TSTypeQuery
]);

/** The scope that declares the variable, seen from outside a class: a class declaration repeats its name in its own scope. */
const declaringScope = ({ defs, scope }: Variable): Scope => {
  const isClassScope = scope.block.type === TSESTree.AST_NODE_TYPES.ClassDeclaration;
  const isClassName = defs.some(({ type }) => type === TSESLint.Scope.DefinitionType.ClassName);

  if (isClassScope && isClassName && scope.upper) return scope.upper;

  return scope;
};

/** Whether the variable belongs to the code around `inner`, below the module or the namespace. */
const isOuterName = (variable: Variable, inner: FunctionNode): boolean => {
  const { block } = declaringScope(variable);
  const isNamespace = block.type === TSESTree.AST_NODE_TYPES.TSModuleDeclaration;
  const isModuleLevel = isNamespace || block.type === TSESTree.AST_NODE_TYPES.Program;

  // The own name of a function expression stands in a scope of its own, which has the function as its block.
  return !isModuleLevel && block !== inner;
};

const byPosition = (first: Reference, second: Reference): number => first.identifier.range[0] - second.identifier.range[0];

/** ESLint's own parser has no types and does not set the field: all its references mean values. */
const isValue = ({ isValueReference }: Reference): boolean => isValueReference !== false;

/** Whether the reference stands in `typeof value` as a type, or in the key of a type. */
const isInType = ({ identifier }: Reference): boolean => {
  let { parent } = identifier;

  while (NAME_PARTS.has(parent.type) && parent.parent) parent = parent.parent;

  return VALUE_TYPES.has(parent.type);
};

/** The references in `node` to names from around it. `scope` is the scope in which `node` stands. */
const referencesIn = (node: TSESTree.Node | undefined, { childScopes, references }: Scope): Reference[] => {
  if (!node) return [];

  const nested = childScopes.flatMap(({ through }) => through);
  const all = [...references, ...nested];
  const [start, end] = node.range;

  return all.filter(({ identifier }) => start <= identifier.range[0] && identifier.range[1] <= end);
};

/** What a local type or a type parameter needs itself. */
const typeReferences = ({ defs, scope }: Variable): Reference[] => {
  const types = defs.filter(({ type }) => type === TSESLint.Scope.DefinitionType.Type);

  return types.flatMap(({ node }) => referencesIn(node, scope));
};

/** The variables from around `inner` that the references mean. `self` is its own name. */
const outerVariables = (references: Reference[], inner: FunctionNode, self: Variable): Variable[] => {
  const variables = references.flatMap(({ resolved }) => resolved ?? []);

  return variables.filter((variable) => variable !== self && isOuterName(variable, inner));
};

/** The names that the function and the type of its variable use from around them, each once and in the order of first use. */
export const outerNamesOf = ({ id, node }: NamedFunction, sourceCode: SourceCode, self: Variable): OuterNames => {
  const { through } = sourceCode.getScope(node);
  const annotated = referencesIn(id.typeAnnotation, sourceCode.getScope(id));
  const all = [...through, ...annotated];
  const references = all.toSorted(byPosition);
  const valueReferences = references.filter(isValue);
  const runtimeReferences = valueReferences.filter((reference) => !isInType(reference));
  const names = new Set(outerVariables(references, node, self));
  const passed = new Set(outerVariables(runtimeReferences, node, self));
  const typed = outerVariables(valueReferences, node, self).filter((variable) => !passed.has(variable));

  // The loop also visits the names that it adds, so it follows a local type to the types behind it.
  for (const name of names) {
    const needed = typeReferences(name);
    const neededValues = outerVariables(needed.filter(isValue), node, self);

    typed.push(...neededValues);

    for (const variable of outerVariables(needed, node, self)) names.add(variable);
  }

  const allNames = [...names];
  const values = allNames.filter((name) => passed.has(name));
  const outerNames: OuterNames = { names: allNames, values, typed };

  return outerNames;
};

/** Whether the variable is the `arguments` of a function, not a parameter with that name. */
export const isArgumentsObject = ({ defs, name }: Variable): boolean => name === 'arguments' && defs.length === 0;

const holdsValue = ({ node, type }: Definition): boolean => {
  return type !== TSESLint.Scope.DefinitionType.Type && node.type !== TSESTree.AST_NODE_TYPES.TSDeclareFunction;
};

/** Whether the variable gets a value anywhere except in its one declaration. */
export const isReassigned = ({ defs, references }: Variable): boolean => {
  const isWrittenLater = references.some((reference) => reference.isWrite() && !reference.init);
  const declarations = defs.filter(holdsValue);

  return isWrittenLater || declarations.length > 1;
};

const functionOf = ({ node, type }: Definition): TSESTree.Node | null => {
  if (type === TSESLint.Scope.DefinitionType.FunctionName) return node;

  const isPlainVariable = type === TSESLint.Scope.DefinitionType.Variable && node.id.type === TSESTree.AST_NODE_TYPES.Identifier;

  if (!isPlainVariable || !node.init || !isFunctionNode(node.init)) return null;

  return node.init;
};

const isClassOrEnum = ({ type }: Definition): boolean => {
  return type === TSESLint.Scope.DefinitionType.ClassName || type === TSESLint.Scope.DefinitionType.TSEnumName;
};

/** Whether the definition is of a named function, a class or an enum that has to move out before `inner` can. */
const isLocalDefinition = (definition: Definition, inner: FunctionNode): boolean => {
  const isType = isClassOrEnum(definition);

  if (isType) return isInsideFunction(definition.node);

  const named = functionOf(definition);

  if (!named) return false;

  const isAround = named.range[0] <= inner.range[0] && inner.range[1] <= named.range[1];

  return isAround || isInsideFunction(named);
};

/** Whether the variable is an enclosing function, an inner function, or a class or an enum of an enclosing function. */
export const isLocalFunctionOrClass = ({ defs }: Variable, inner: FunctionNode): boolean => {
  return defs.some((definition) => isLocalDefinition(definition, inner));
};
