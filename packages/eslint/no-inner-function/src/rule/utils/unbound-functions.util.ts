import { TSESTree } from '@typescript-eslint/utils';

import type { FunctionNode } from '../common/no-inner-function.type.ts';
import { isFunctionNode } from './named-function.util.ts';

type Binds = (parent: TSESTree.Node, child: TSESTree.Node) => boolean;

/** All of their content has a `this` of its own. An interface and a signature have one for `this` as a type. */
const THIS_OWNERS = new Set<TSESTree.AST_NODE_TYPES>([
  TSESTree.AST_NODE_TYPES.FunctionDeclaration,
  TSESTree.AST_NODE_TYPES.FunctionExpression,
  TSESTree.AST_NODE_TYPES.StaticBlock,
  TSESTree.AST_NODE_TYPES.TSEmptyBodyFunctionExpression,
  TSESTree.AST_NODE_TYPES.TSIndexSignature,
  TSESTree.AST_NODE_TYPES.TSInterfaceBody
]);

/** Their value and type have a `this` of their own; the key and the decorators take it from around the class. */
const CLASS_FIELDS = new Set<TSESTree.AST_NODE_TYPES>([
  TSESTree.AST_NODE_TYPES.AccessorProperty,
  TSESTree.AST_NODE_TYPES.PropertyDefinition,
  TSESTree.AST_NODE_TYPES.TSAbstractAccessorProperty,
  TSESTree.AST_NODE_TYPES.TSAbstractPropertyDefinition
]);

/** Whether `parent` gives `this`, `super`, `new.target` and `this` as a type a meaning of their own in `child`. */
export const bindsThis = (parent: TSESTree.Node, child: TSESTree.Node): boolean => {
  const isOwner = THIS_OWNERS.has(parent.type);

  if (isOwner) return true;

  const isField = CLASS_FIELDS.has(parent.type);

  if (!isField || !('key' in parent)) return false;

  return child !== parent.key && child.type !== TSESTree.AST_NODE_TYPES.Decorator;
};

/** Whether `parent` is the body of a class that declares the private name. */
export const declaresPrivateName = (parent: TSESTree.Node, name: string): boolean => {
  if (parent.type !== TSESTree.AST_NODE_TYPES.ClassBody) return false;

  return parent.body.some((member) => {
    return 'key' in member && member.key.type === TSESTree.AST_NODE_TYPES.PrivateIdentifier && member.key.name === name;
  });
};

/** The function whose variable has `child` as its name and type: the type moves out together with the function. */
const functionOfName = (parent: TSESTree.Node, child: TSESTree.Node): FunctionNode | undefined => {
  if (parent.type !== TSESTree.AST_NODE_TYPES.VariableDeclarator || parent.id !== child) return undefined;

  if (!parent.init || !isFunctionNode(parent.init)) return undefined;

  return parent.init;
};

/** The functions that take the meaning of `node` from outside: those around it, below the first parent that binds it. */
export const unboundFunctions = (node: TSESTree.Node, binds: Binds): FunctionNode[] => {
  const functions: FunctionNode[] = [];
  let child = node;
  let parent = node.parent;

  while (parent && !binds(parent, child)) {
    const named = functionOfName(parent, child);

    if (named) functions.push(named);

    if (isFunctionNode(parent)) functions.push(parent);

    child = parent;
    parent = parent.parent;
  }

  return functions;
};
