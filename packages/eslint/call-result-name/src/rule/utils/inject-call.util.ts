import { ASTUtils, TSESLint, TSESTree } from '@typescript-eslint/utils';

/** Whether the definition is `inject` in an import of `@angular/core`, also under another local name. */
const isInjectImport = (definition: TSESLint.Scope.Definition): boolean => {
  if (definition.type !== TSESLint.Scope.DefinitionType.ImportBinding) return false;

  const { node, parent } = definition;

  if (parent.type !== TSESTree.AST_NODE_TYPES.ImportDeclaration || parent.source.value !== '@angular/core') return false;

  if (node.type !== TSESTree.AST_NODE_TYPES.ImportSpecifier) return false;

  const { imported } = node;
  const name = imported.type === TSESTree.AST_NODE_TYPES.Identifier ? imported.name : imported.value;

  return name === 'inject';
};

/** Whether the call is a call of the name that the file imports as `inject` from `@angular/core`. */
export const isInjectCall = ({ callee }: TSESTree.CallExpression, sourceCode: Readonly<TSESLint.SourceCode>): boolean => {
  if (callee.type !== TSESTree.AST_NODE_TYPES.Identifier) return false;

  const scope = sourceCode.getScope(callee);
  const variable = ASTUtils.findVariable(scope, callee);
  const definitions = variable?.defs ?? [];

  return definitions.some(isInjectImport);
};
