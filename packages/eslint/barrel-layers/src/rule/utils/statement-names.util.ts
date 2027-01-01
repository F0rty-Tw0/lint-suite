import { TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

import { DEFAULT_EXPORT } from '../common/barrel-layers.const.ts';
import type { UsedName } from '../common/barrel-layers.type.ts';
import { namesReadFromVariable } from './used-names.util.ts';

type SourceCode = Readonly<TSESLint.SourceCode>;

const { AST_NODE_TYPES } = TSESTree;

export const moduleName = (node: TSESTree.Identifier | TSESTree.StringLiteral): string => {
  if (node.type === AST_NODE_TYPES.Identifier) return node.name;

  return node.value;
};

const bracedName = (node: TSESTree.ImportClause): string[] => {
  if (node.type !== AST_NODE_TYPES.ImportSpecifier) return [];

  return [moduleName(node.imported)];
};

/** The names in the braces of an `import` statement. */
export const importSpecifiers = ({ specifiers }: TSESTree.ImportDeclaration): string[] => specifiers.flatMap(bracedName);

/** The names that an `import` statement takes from its source. For `import * as ns`, the names that the file reads from it. */
export const importedNames = (sourceCode: SourceCode, statement: TSESTree.ImportDeclaration): UsedName[] => {
  const namesOf = (node: TSESTree.ImportClause): UsedName[] => {
    const members = (): UsedName[] => namesReadFromVariable(sourceCode, statement, node.local.name);

    if (node.type === AST_NODE_TYPES.ImportNamespaceSpecifier) return members();

    const [name = DEFAULT_EXPORT] = bracedName(node);

    return [{ node, path: [name], members }];
  };

  return statement.specifiers.flatMap(namesOf);
};

const reExportedName = (node: TSESTree.ExportSpecifier): UsedName => {
  const usedName: UsedName = { node, path: [moduleName(node.local)] };

  return usedName;
};

/** The names that `export { … } from` takes from its source. */
export const reExportedNames = ({ specifiers }: TSESTree.ExportNamedDeclaration): UsedName[] => specifiers.map(reExportedName);
