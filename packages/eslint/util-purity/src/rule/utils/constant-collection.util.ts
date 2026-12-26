import { TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import { isInTypeQuery } from './type-query.util.ts';

type Reference = TSESLint.Scope.Reference;

const { AST_NODE_TYPES } = TSESTree;

const COLLECTIONS: ReadonlySet<string> = new Set(['Map', 'Set']);

const READONLY_TYPES: ReadonlySet<string> = new Set(['ReadonlyMap', 'ReadonlySet']);

const SET_OPERATIONS: string[] = [
  'difference',
  'intersection',
  'isDisjointFrom',
  'isSubsetOf',
  'isSupersetOf',
  'symmetricDifference',
  'union'
];

const SET_OPERATION_NAMES: ReadonlySet<string> = new Set(SET_OPERATIONS);

const READING_MEMBERS: ReadonlySet<string> = new Set([
  'entries',
  'forEach',
  'get',
  'has',
  'keys',
  'size',
  'values',
  ...SET_OPERATIONS
]);

const COPYING_CALLS: ReadonlySet<string> = new Set(['Array.from', 'Object.fromEntries']);

const isNamed = (node: TSESTree.Node, names: ReadonlySet<string>): boolean => {
  return node.type === AST_NODE_TYPES.Identifier && names.has(node.name);
};

const isReadingMember = (member: TSESTree.MemberExpression, node: TSESTree.Node): boolean => {
  const isObject = member.object === node && !member.computed;

  return isObject && isNamed(member.property, READING_MEMBERS);
};

/** `Array.from(names)` and `Object.fromEntries(names)` copy it; `other.union(names)` only reads it. */
const isReadingCall = (callee: TSESTree.Expression): boolean => {
  if (callee.type !== AST_NODE_TYPES.MemberExpression) return false;

  if (callee.computed) return false;

  const isSetOperation = isNamed(callee.property, SET_OPERATION_NAMES);

  if (isSetOperation) return true;

  if (callee.object.type !== AST_NODE_TYPES.Identifier) return false;

  if (callee.property.type !== AST_NODE_TYPES.Identifier) return false;

  return COPYING_CALLS.has(`${callee.object.name}.${callee.property.name}`);
};

const isReadInExpression = (parent: TSESTree.Node, node: TSESTree.Node): boolean => {
  if (parent.type === AST_NODE_TYPES.MemberExpression) return isReadingMember(parent, node);

  if (parent.type === AST_NODE_TYPES.NewExpression) return isNamed(parent.callee, COLLECTIONS);

  if (parent.type === AST_NODE_TYPES.CallExpression) return isReadingCall(parent.callee);

  if (parent.type === AST_NODE_TYPES.ForOfStatement) return parent.right === node;

  return parent.type === AST_NODE_TYPES.SpreadElement;
};

const isRead = (node: TSESTree.Node): boolean => {
  const { parent } = node;

  if (parent === undefined) return false;

  const isTypeOnly = isInTypeQuery(node);

  return isTypeOnly || isReadInExpression(parent, node);
};

const isReadingReference = (reference: Reference): boolean => {
  const isDeclaration = reference.init === true;

  return isDeclaration || isRead(reference.identifier);
};

const isReadonlyTyped = (id: TSESTree.Identifier): boolean => {
  const annotation = id.typeAnnotation?.typeAnnotation;

  if (annotation?.type !== AST_NODE_TYPES.TSTypeReference) return false;

  return isNamed(annotation.typeName, READONLY_TYPES);
};

/**
 * Whether the module-level `new Set(...)` or `new Map(...)` in `declarator` is a constant: its type forbids a change,
 * or the file only reads it and does not export it. `references` are all uses of the declared name.
 */
export const isConstantCollection = (declarator: TSESTree.VariableDeclarator, references: Reference[]): boolean => {
  const { id, init, parent } = declarator;

  if (id.type !== AST_NODE_TYPES.Identifier) return false;

  if (init?.type !== AST_NODE_TYPES.NewExpression) return false;

  const isCollection = isNamed(init.callee, COLLECTIONS);

  if (!isCollection) return false;

  const isTypedReadonly = isReadonlyTyped(id);

  if (isTypedReadonly) return true;

  const isExported = parent.parent.type === AST_NODE_TYPES.ExportNamedDeclaration;

  if (isExported) return false;

  return references.every(isReadingReference);
};
