import { ASTUtils, TSESTree } from '@typescript-eslint/utils';
import type { TSESLint } from '@typescript-eslint/utils';

const isGlobal = (node: TSESTree.Node, name: string, sourceCode: Readonly<TSESLint.SourceCode>): boolean => {
  if (node.type !== TSESTree.AST_NODE_TYPES.Identifier || node.name !== name) return false;

  const scope = sourceCode.getScope(node);
  const variable = ASTUtils.findVariable(scope, node);

  return variable === null || variable.defs.length === 0;
};

/** The global `fetch` or `globalThis.fetch`, not a function of the same name that the file declares or imports. */
export const isGlobalFetch = (callee: TSESTree.Node, sourceCode: Readonly<TSESLint.SourceCode>): boolean => {
  if (callee.type !== TSESTree.AST_NODE_TYPES.MemberExpression) return isGlobal(callee, 'fetch', sourceCode);

  return ASTUtils.getPropertyName(callee) === 'fetch' && isGlobal(callee.object, 'globalThis', sourceCode);
};
