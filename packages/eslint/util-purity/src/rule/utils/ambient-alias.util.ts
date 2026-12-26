import { TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import { isInTypeQuery } from './type-query.util.ts';

type Reference = TSESLint.Scope.Reference;

type Variable = TSESLint.Scope.Variable;

type ReferenceIdentifier = Reference['identifier'];

const { AST_NODE_TYPES } = TSESTree;

const isImplicitGlobal = (variable: Variable): boolean => variable.defs.length === 0;

const referencesOf = (variable: Variable): Reference[] => variable.references;

const isValueReference = (reference: Reference): boolean => reference.isValueReference;

const identifierOf = (reference: Reference): ReferenceIdentifier => reference.identifier;

const isIdentifier = (node: ReferenceIdentifier): node is TSESTree.Identifier => node.type === AST_NODE_TYPES.Identifier;

const memberOf = (identifier: TSESTree.Identifier): TSESTree.MemberExpression[] => {
  const { parent } = identifier;

  if (parent.type !== AST_NODE_TYPES.MemberExpression) return [];

  if (parent.object !== identifier) return [];

  return [parent];
};

const isCallee = (identifier: TSESTree.Identifier): boolean => {
  const { parent } = identifier;

  if (parent.type !== AST_NODE_TYPES.CallExpression) return false;

  return parent.callee === identifier;
};

const isBareValue = (identifier: TSESTree.Identifier): boolean => {
  const members = memberOf(identifier);
  const callee = isCallee(identifier);
  const typeQuery = isInTypeQuery(identifier);
  const isBare = members.length === 0 && !callee && !typeQuery;

  return isBare;
};

/** Value references to `names` that no binding in the file shadows. */
const ambientIdentifiers = (globalScope: TSESLint.Scope.Scope, names: ReadonlySet<string>): TSESTree.Identifier[] => {
  const isAmbientName = (identifier: TSESTree.Identifier): boolean => names.has(identifier.name);
  const implicitGlobals = globalScope.variables.filter(isImplicitGlobal);
  const resolved = implicitGlobals.flatMap(referencesOf);
  const references = [...globalScope.through, ...resolved];
  const values = references.filter(isValueReference);
  const referenced = values.map(identifierOf);
  const identifiers = referenced.filter(isIdentifier);

  return identifiers.filter(isAmbientName);
};

export const ambientAliases = (globalScope: TSESLint.Scope.Scope, names: ReadonlySet<string>): TSESTree.Identifier[] => {
  const ambient = ambientIdentifiers(globalScope, names);
  const aliases = ambient.filter(isBareValue);

  return aliases;
};

/** The member accesses on an ambient global, such as `process.env`. */
export const ambientMembers = (globalScope: TSESLint.Scope.Scope, names: ReadonlySet<string>): TSESTree.MemberExpression[] => {
  const ambient = ambientIdentifiers(globalScope, names);
  const members = ambient.flatMap(memberOf);

  return members;
};
