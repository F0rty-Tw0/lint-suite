import { TSESTree } from '@typescript-eslint/utils';

/** The text of a name in the braces of an import or export, which can be a string: `export { 'a b' as a } from`. */
export const moduleName = (node: TSESTree.Identifier | TSESTree.StringLiteral): string => {
  if (node.type === TSESTree.AST_NODE_TYPES.Identifier) return node.name;

  return node.value;
};
