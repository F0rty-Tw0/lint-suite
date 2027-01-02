import { literalText } from '@lint-suite/rule-internals/utils/literal-text.util.ts';
import { TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import type { UsedName } from '../common/barrel-layers.type.ts';

type Scope = TSESLint.Scope.Scope;
type SourceCode = Readonly<TSESLint.SourceCode>;

type Member = {
  readonly node: TSESTree.Node;
  readonly name: string;
};

const { AST_NODE_TYPES } = TSESTree;

/** `X` in `ns.X`, `ns['X']`, `{ X: … }` and `{ 'X': … }`. */
const keyText = (key: TSESTree.Node, isComputed: boolean): string | undefined => {
  if (!isComputed && key.type === AST_NODE_TYPES.Identifier) return key.name;

  return literalText(key);
};

const memberNameIn = (parent: TSESTree.Node | undefined, node: TSESTree.Node): string | undefined => {
  if (parent?.type === AST_NODE_TYPES.MemberExpression && parent.object === node) return keyText(parent.property, parent.computed);

  if (parent?.type === AST_NODE_TYPES.TSQualifiedName && parent.left === node) return parent.right.name;

  if (parent?.type === AST_NODE_TYPES.JSXMemberExpression && parent.object === node) return parent.property.name;

  return undefined;
};

/** What the parent of `node` reads from it: `X` for `ns.X`, as a value, a type or a tag. */
const memberOf = (node: TSESTree.Node): Member | undefined => {
  const { parent } = node;
  const name = memberNameIn(parent, node);

  if (!parent || name === undefined) return undefined;

  const member: Member = { node: parent, name };

  return member;
};

const memberPath = (node: TSESTree.Node): string[] => {
  const member = memberOf(node);

  if (!member) return [];

  const inner = memberPath(member.node);

  return [member.name, ...inner];
};

const propertyName = (node: TSESTree.Node): UsedName[] => {
  if (node.type !== AST_NODE_TYPES.Property) return [];

  const name = keyText(node.key, node.computed);

  if (name === undefined) return [];

  return [{ node, path: [name] }];
};

const patternNames = (pattern: TSESTree.Node): UsedName[] => {
  if (pattern.type !== AST_NODE_TYPES.ObjectPattern) return [];

  return pattern.properties.flatMap(propertyName);
};

/** The names that are read where a module stands: `ns.X`, or `X` in `const { X } = ns`. None when it is passed on whole. */
const namesReadFrom = (node: TSESTree.Node): UsedName[] => {
  const member = memberOf(node);

  if (member) return [{ node: member.node, path: memberPath(node) }];

  const { parent } = node;

  if (parent?.type !== AST_NODE_TYPES.VariableDeclarator || parent.init !== node) return [];

  return patternNames(parent.id);
};

const variableIn = (scope: Scope | null, name: string): TSESLint.Scope.Variable | undefined => {
  if (!scope) return undefined;

  return scope.set.get(name) ?? variableIn(scope.upper, name);
};

/** The names that the file reads from the variable `name`, which holds a module. `node` lies where the variable is known. */
export const namesReadFromVariable = (sourceCode: SourceCode, node: TSESTree.Node, name: string): UsedName[] => {
  const variable = variableIn(sourceCode.getScope(node), name);
  const references = variable?.references ?? [];

  return references.flatMap(({ identifier }) => namesReadFrom(identifier));
};

/** The names that are read from the variable or the pattern that a module is given to. */
const receivedNames = (sourceCode: SourceCode, scopeNode: TSESTree.Node, receiver: TSESTree.Node | undefined): UsedName[] => {
  if (!receiver) return [];

  if (receiver.type === AST_NODE_TYPES.Identifier) return namesReadFromVariable(sourceCode, scopeNode, receiver.name);

  return patternNames(receiver);
};

const callbackNames = (sourceCode: SourceCode, callback: TSESTree.Node | undefined): UsedName[] => {
  const isArrow = callback?.type === AST_NODE_TYPES.ArrowFunctionExpression;

  if (!isArrow && callback?.type !== AST_NODE_TYPES.FunctionExpression) return [];

  return receivedNames(sourceCode, callback, callback.params[0]);
};

const awaitedNames = (sourceCode: SourceCode, node: TSESTree.AwaitExpression): UsedName[] => {
  const { parent } = node;

  if (parent.type !== AST_NODE_TYPES.VariableDeclarator) return namesReadFrom(node);

  return receivedNames(sourceCode, parent, parent.id);
};

/** The names that are read from `import('…')`, after `await` or in the callback of `then`. */
export const dynamicImportNames = (sourceCode: SourceCode, node: TSESTree.ImportExpression): UsedName[] => {
  const { parent } = node;

  if (parent.type === AST_NODE_TYPES.AwaitExpression) return awaitedNames(sourceCode, parent);

  const member = memberOf(node);
  const call = member?.node.parent;

  if (member?.name !== 'then' || call?.type !== AST_NODE_TYPES.CallExpression) return [];

  return callbackNames(sourceCode, call.arguments[0]);
};

const entityPath = (name: TSESTree.EntityName): string[] => {
  if (name.type === AST_NODE_TYPES.Identifier) return [name.name];

  if (name.type !== AST_NODE_TYPES.TSQualifiedName) return [];

  const outer = entityPath(name.left);

  return [...outer, name.right.name];
};

/** `X` in the type `import('…').X`. */
export const importTypeNames = (node: TSESTree.TSImportType): UsedName[] => {
  if (!node.qualifier) return [];

  return [{ node, path: entityPath(node.qualifier) }];
};
