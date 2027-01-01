import { TSESTree } from '@typescript-eslint/utils';

/** Whether a new statement can stand before `node`, because `parent` holds a list of statements. */
const holdsStatement = (parent: TSESTree.Node, node: TSESTree.Node): boolean => {
  if (parent.type === TSESTree.AST_NODE_TYPES.SwitchCase) return node !== parent.test;

  return (
    parent.type === TSESTree.AST_NODE_TYPES.Program ||
    parent.type === TSESTree.AST_NODE_TYPES.BlockStatement ||
    parent.type === TSESTree.AST_NODE_TYPES.StaticBlock ||
    parent.type === TSESTree.AST_NODE_TYPES.TSModuleBlock
  );
};

export const enclosingStatement = (node: TSESTree.Node): TSESTree.Node => {
  const { parent } = node;

  if (!parent) return node;

  const isStatement = holdsStatement(parent, node);

  if (isStatement) return node;

  return enclosingStatement(parent);
};
