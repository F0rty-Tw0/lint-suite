import { AST_NODE_TYPES } from '@typescript-eslint/utils';
import type { TSESTree } from '@typescript-eslint/utils';

const TYPE_DECLARATIONS: ReadonlySet<AST_NODE_TYPES> = new Set([
  AST_NODE_TYPES.TSTypeAliasDeclaration,
  AST_NODE_TYPES.TSInterfaceDeclaration,
  AST_NODE_TYPES.TSDeclareFunction
]);

const VALUE_DECLARATIONS: ReadonlySet<AST_NODE_TYPES> = new Set([
  AST_NODE_TYPES.VariableDeclaration,
  AST_NODE_TYPES.FunctionDeclaration,
  AST_NODE_TYPES.ClassDeclaration,
  AST_NODE_TYPES.TSEnumDeclaration
]);

const isAmbient = (node: TSESTree.Node): boolean => 'declare' in node && node.declare;

const isExportedValue = (declaration: TSESTree.NamedExportDeclarations): boolean => {
  const isType = TYPE_DECLARATIONS.has(declaration.type);

  return !isType && !isAmbient(declaration);
};

const isDefaultValue = (declaration: TSESTree.DefaultExportDeclarations): boolean => {
  const isType = TYPE_DECLARATIONS.has(declaration.type);
  const isName = declaration.type === AST_NODE_TYPES.Identifier;

  return !isType && !isName;
};

/** Whether a top-level statement declares something that exists at runtime; `export default name` may name a type, so it does not count. */
export const isRuntimeValue = (statement: TSESTree.ProgramStatement): boolean => {
  if (statement.type === AST_NODE_TYPES.ExportDefaultDeclaration) return isDefaultValue(statement.declaration);

  if (statement.type === AST_NODE_TYPES.ExportNamedDeclaration) {
    if (statement.declaration === null) return false;

    return isExportedValue(statement.declaration);
  }

  const isValue = VALUE_DECLARATIONS.has(statement.type);

  return isValue && !isAmbient(statement);
};
