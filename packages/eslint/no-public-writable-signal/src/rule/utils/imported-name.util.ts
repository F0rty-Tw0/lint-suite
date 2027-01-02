import { TSESLint, TSESTree } from '@typescript-eslint/utils';

import type { ImportedName, PackageNames } from '../common/no-public-writable-signal.type.ts';

const variableNamed = (name: string, start: TSESLint.Scope.Scope): TSESLint.Scope.Variable | undefined => {
  for (let scope: TSESLint.Scope.Scope | null = start; scope; scope = scope.upper) {
    const variable = scope.set.get(name);

    if (variable) return variable;
  }

  return undefined;
};

const specifierName = (specifier: TSESTree.Node): string | null => {
  if (specifier.type !== TSESTree.AST_NODE_TYPES.ImportSpecifier) return null;

  const { imported } = specifier;

  return imported.type === TSESTree.AST_NODE_TYPES.Identifier ? imported.name : imported.value;
};

const importOf = (identifier: TSESTree.Identifier, sourceCode: TSESLint.SourceCode): ImportedName | undefined => {
  const variable = variableNamed(identifier.name, sourceCode.getScope(identifier));
  const definition = variable?.defs[0];

  if (definition?.type !== TSESLint.Scope.DefinitionType.ImportBinding) return undefined;

  if (definition.parent.type !== TSESTree.AST_NODE_TYPES.ImportDeclaration) return undefined;

  const name = specifierName(definition.node);
  const imported: ImportedName = { source: definition.parent.source.value, name };

  return imported;
};

const memberOf = (namespace: ImportedName | undefined, member: TSESTree.Node): ImportedName | undefined => {
  // `httpResource.text()` is a form of `httpResource()`.
  if (namespace?.name !== null) return namespace;

  if (member.type !== TSESTree.AST_NODE_TYPES.Identifier) return undefined;

  const imported: ImportedName = { source: namespace.source, name: member.name };

  return imported;
};

/** The package and the exported name behind `signal`, `state` in `import { signal as state }`, and `ng.signal`. */
const importedNameOf = (node: TSESTree.Node, sourceCode: TSESLint.SourceCode): ImportedName | undefined => {
  if (node.type === TSESTree.AST_NODE_TYPES.Identifier) return importOf(node, sourceCode);

  if (node.type === TSESTree.AST_NODE_TYPES.TSQualifiedName) return memberOf(importedNameOf(node.left, sourceCode), node.right);

  if (node.type !== TSESTree.AST_NODE_TYPES.MemberExpression || node.computed) return undefined;

  return memberOf(importedNameOf(node.object, sourceCode), node.property);
};

/** Whether `node` is one of `names`, imported from its package. */
export const isImportedFrom = (names: PackageNames, node: TSESTree.Node, sourceCode: TSESLint.SourceCode): boolean => {
  const imported = importedNameOf(node, sourceCode);

  if (!imported || imported.name === null) return false;

  const packageNames = names.get(imported.source) ?? [];

  return packageNames.includes(imported.name);
};
