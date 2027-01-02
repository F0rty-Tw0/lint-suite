import { literalText } from '@lint-suite/rule-internals/utils/literal-text.util.ts';
import { ASTUtils, TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import type { UsedName } from '../common/layer-packages.type.ts';

type SourceCode = Readonly<TSESLint.SourceCode>;

const { AST_NODE_TYPES } = TSESTree;

/** The text of a name that stands before `as`, in an import, an export or a pattern. */
export const nameText = (node: TSESTree.Node): string | undefined => {
  if (node.type === AST_NODE_TYPES.Identifier) return node.name;

  return literalText(node);
};

const usedName = (name: string | undefined, node: TSESTree.Node): UsedName[] => {
  if (name === undefined) return [];

  const used: UsedName = { name, node };

  return [used];
};

const memberName = (key: TSESTree.Node, isComputed: boolean): UsedName[] => {
  const readText = isComputed ? literalText : nameText;
  const name = readText(key);

  return usedName(name, key);
};

const propertyName = (property: TSESTree.Property | TSESTree.RestElement): UsedName[] => {
  if (property.type === AST_NODE_TYPES.RestElement) return [];

  return memberName(property.key, property.computed);
};

/** `ngxs.Store`, `ngxs['Store']`, the type `ngxs.Store` and `const { Store } = ngxs`. Empty for a namespace passed on whole. */
const membersRead = ({ identifier }: TSESLint.Scope.Reference): UsedName[] => {
  const { parent } = identifier;

  if (parent.type === AST_NODE_TYPES.MemberExpression) return memberName(parent.property, parent.computed);

  if (parent.type === AST_NODE_TYPES.TSQualifiedName) return memberName(parent.right, false);

  if (parent.type !== AST_NODE_TYPES.VariableDeclarator || parent.id.type !== AST_NODE_TYPES.ObjectPattern) return [];

  return parent.id.properties.flatMap(propertyName);
};

/** Each member once, where it is read first, as a named import would stand once. */
const namesReadFrom = (namespace: TSESTree.Identifier, sourceCode: SourceCode): UsedName[] => {
  const scope = sourceCode.getScope(namespace);
  const variable = ASTUtils.findVariable(scope, namespace);
  const references = variable?.references ?? [];
  const members = references.flatMap(membersRead);

  return members.filter(({ name }, index) => members.findIndex((member) => member.name === name) === index);
};

/** The names that an import takes from its package. For `import * as ngxs` those are the members that the file reads. */
export const importedNames = (node: TSESTree.ImportDeclaration, sourceCode: SourceCode): UsedName[] => {
  const namesOf = (specifier: TSESTree.ImportClause): UsedName[] => {
    if (specifier.type === AST_NODE_TYPES.ImportNamespaceSpecifier) return namesReadFrom(specifier.local, sourceCode);

    if (specifier.type === AST_NODE_TYPES.ImportDefaultSpecifier) return usedName('default', specifier);

    const name = nameText(specifier.imported);

    return usedName(name, specifier);
  };

  return node.specifiers.flatMap(namesOf);
};
