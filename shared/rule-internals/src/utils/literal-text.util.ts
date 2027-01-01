import { TSESTree } from '@typescript-eslint/utils';

/** The text of a string literal, or of a template literal without expressions. */
export const literalText = (node: TSESTree.Node | null | undefined): string | undefined => {
  if (node?.type === TSESTree.AST_NODE_TYPES.Literal && typeof node.value === 'string') return node.value;

  if (node?.type !== TSESTree.AST_NODE_TYPES.TemplateLiteral || node.expressions.length > 0) return undefined;

  return node.quasis[0]?.value.cooked ?? undefined;
};
