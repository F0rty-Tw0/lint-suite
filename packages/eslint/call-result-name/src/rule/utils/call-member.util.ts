import { isTypeWrapper, withoutTypeWrapper } from '@lint-suite/rule-internals/utils/type-wrapper.util.ts';
import { ASTUtils, TSESTree } from '@typescript-eslint/utils';

/** The call in `find(id)`, `(list?.find(id))`, `find(id)!`, `find(id) as Order` and `find(id) satisfies Order`. */
export const callBehind = (node: TSESTree.Node): TSESTree.CallExpression | undefined => {
  const value = withoutTypeWrapper(node);

  if (value.type === TSESTree.AST_NODE_TYPES.ChainExpression) return callBehind(value.expression);

  if (value.type !== TSESTree.AST_NODE_TYPES.CallExpression) return undefined;

  return value;
};

/** Whether the value of `node` is called where it stands, as in `node()`, `node?.()`, `node!()` and the template tag `node`. */
export const isCalled = (node: TSESTree.Node): boolean => {
  const { parent } = node;

  if (!parent) return false;

  const isWrapped = isTypeWrapper(parent) || parent.type === TSESTree.AST_NODE_TYPES.ChainExpression;

  if (isWrapped) return isCalled(parent);

  if (parent.type === TSESTree.AST_NODE_TYPES.TaggedTemplateExpression) return parent.tag === node;

  if (parent.type !== TSESTree.AST_NODE_TYPES.CallExpression) return false;

  return parent.callee === node;
};

/** Whether `parent` is a loop that runs its part `node` again in each round, before or after the body. */
const isLoopTest = (node: TSESTree.Node, parent: TSESTree.Node): boolean => {
  if (parent.type === TSESTree.AST_NODE_TYPES.ForStatement) return parent.test === node || parent.update === node;

  const isWhile = parent.type === TSESTree.AST_NODE_TYPES.WhileStatement || parent.type === TSESTree.AST_NODE_TYPES.DoWhileStatement;

  return isWhile && parent.test === node;
};

/** Whether `node` is a part of a loop test or of a `for` update, with no function in between. */
export const isInLoopTest = (node: TSESTree.Node): boolean => {
  const { parent } = node;
  const isInFunction = ASTUtils.isFunction(node);

  if (!parent || isInFunction) return false;

  return isLoopTest(node, parent) || isInLoopTest(parent);
};
